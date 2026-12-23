import { randomUUID } from "crypto";
import { getEngine, resolveEngine, fillRolePlaceholders, hasUnfilledPlaceholder, applyCustomisation } from "./engines";
import { castRoles } from "./casting";
import { writeNames, writeShared, writeCharacter, reviewKit, writeReskin, type CharacterNames } from "./writer";
import { buildCustomEngine, engineForOrder, hasCustomSetting, loadCustomEngine, ReskinError, saveCustomEngine } from "./custom-setting";
import { renderKit } from "./pdf/render";
import { getStore, type Store } from "./store";
import { sendKitEmail, sendAdminAlert, emailEnabled, downloadToken } from "./email";
import { siteUrl } from "./site";
import {
  GENERATION_BUDGET_MS,
  HEARTBEAT_MS,
  LostLock,
  MAX_GENERATION_CLAIMS,
  RetryLater,
  freshLock,
  lockIsBusy,
  mergeProgress,
  nextClaimCount,
  shouldRewrite,
  shouldRunReview,
} from "./generation";
import type { CharacterContent, Engine, GuestInput, Kit, KitDraft, KitProgress, Order, ReviewResult, SharedContent } from "./types";

/** First draft plus up to two rewrites of only the parts the checks flagged. */
const WRITE_ROUNDS = 3;
/** Words a writer leaves behind when it didn't finish a passage. */
const UNFINISHED_TEXT = /\bplaceholder\b|\bTODO\b|\bTBD\b|lorem ipsum|\[insert\b/i;

/** Runs a paid order from casting to delivered email. Safe to call more than once; a live run is left alone. */
export async function processOrder(orderId: string, store: Store = getStore()): Promise<Order> {
  const claimed = await claimGeneration(orderId, store);
  if (!claimed) {
    const order = await store.getOrder(orderId);
    if (!order) throw new Error(`Order ${orderId} not found`);
    return order;
  }

  let { order } = claimed;
  const { token } = claimed;
  const started = Date.now();
  const ac = new AbortController();
  const heartbeat = setInterval(() => {
    void touchLock(store, orderId, token).then((state) => {
      if (state === "lost") ac.abort();
    });
  }, HEARTBEAT_MS);
  const progress = progressReporter(store, orderId, token, ac, order.progress);
  const drafts = draftWriter(store, orderId, token);
    const deadline = started + GENERATION_BUDGET_MS;

  try {
    order = await prepareCustomSetting(order, ac.signal);
    const kit = await buildKit(order, progress.report, {
      deadline,
      signal: ac.signal,
      saveDraft: drafts.save,
    });
    // Leave the last slice of the 300s limit for handing off, not for starting a print we cannot finish.
    if (Date.now() - started > 275_000) throw new RetryLater("Saving the written booklets and printing on the next pass.");
    progress.report({ step: "printing" });
    await progress.flush();
    await drafts.flush();
    const files = await renderAndStore(order, kit);
    const done = await casIfToken(store, orderId, token, {
      kit_files: files,
      status: "delivered",
      error: kit.review_notes,
      email_sent: false,
      generation: undefined,
      draft: undefined,
    });
    if (!done) return (await store.getOrder(orderId)) ?? order;
    let saved = done;
    try {
      if (emailEnabled()) {
        await sendKitEmail(saved);
        saved = await store.updateOrder(orderId, { email_sent: true });
      }
    } catch (err) {
      console.error("Kit email failed", orderId, err);
    }
    if (kit.review_notes) await sendAdminAlert(saved, `Delivered, but please check: ${kit.review_notes}`).catch(() => undefined);
    return saved;
  } catch (err) {
    await progress.flush().catch(() => undefined);
    await drafts.flush().catch(() => undefined);
    if (err instanceof LostLock || ac.signal.aborted) return (await store.getOrder(orderId)) ?? order;
    const message = err instanceof Error ? err.message : String(err);
    const giveUp = order.attempts >= MAX_GENERATION_CLAIMS || err instanceof NeedsReview;
    const status = giveUp ? "needs_review" : "paid";
    const saved = await casIfToken(store, orderId, token, { status, error: message.slice(0, 900), generation: undefined });
    if (!saved) return (await store.getOrder(orderId)) ?? order;
    if (status === "needs_review") await sendAdminAlert(saved, message).catch(() => undefined);
    else await chainResume(orderId);
    return saved;
  } finally {
    clearInterval(heartbeat);
  }
}

/**
 * Takes the order if nobody holds a fresh lock. Returns null when another run is
 * already writing, or when this order should no longer be generated.
 */
export async function claimGeneration(orderId: string, store: Store = getStore()): Promise<{ order: Order; token: string } | null> {
  for (let i = 0; i < 5; i++) {
    const cur = await store.getOrder(orderId);
    if (!cur) throw new Error(`Order ${orderId} not found`);
    if (cur.status !== "paid" && cur.status !== "generating") return null;
    if (lockIsBusy(cur)) return null;
    const claims = nextClaimCount(cur);
    if (claims > MAX_GENERATION_CLAIMS) {
      await store.updateOrder(orderId, { status: "needs_review", error: cur.error || "Too many attempts", generation: undefined });
      return null;
    }
    const token = randomUUID();
    const next = await store.compareAndSwap(orderId, cur.updated_at, {
      status: "generating",
      attempts: claims,
      error: undefined,
      generation: freshLock(claims, token),
    });
    if (next?.generation?.token === token) return { order: next, token };
  }
  return null;
}

async function touchLock(store: Store, orderId: string, token: string): Promise<"ok" | "lost" | "retry"> {
  try {
    const cur = await store.getOrder(orderId);
    if (!cur || cur.generation?.token !== token) return "lost";
    const saved = await store.compareAndSwap(orderId, cur.updated_at, {
      generation: { ...cur.generation, heartbeat_at: new Date().toISOString() },
    });
    return saved ? "ok" : "retry";
  } catch (err) {
    console.error("Heartbeat failed", orderId, err);
    return "retry";
  }
}

async function casIfToken(store: Store, orderId: string, token: string, patch: Partial<Order>): Promise<Order | null> {
  for (let i = 0; i < 6; i++) {
    const cur = await store.getOrder(orderId);
    if (!cur || cur.generation?.token !== token) return null;
    const saved = await store.compareAndSwap(orderId, cur.updated_at, patch);
    if (saved) return saved;
  }
  return null;
}

/** Starts another invocation so a closed tab still gets a resume. The kit page does this too. */
async function chainResume(orderId: string) {
  if (process.env.VERCEL !== "1") return;
  try {
    const url = `${siteUrl()}/api/kit/${orderId}/resume?t=${downloadToken(orderId)}`;
    await fetch(url, { method: "POST" });
  } catch (err) {
    console.error("Could not continue kit generation", orderId, err);
  }
}

export class NeedsReview extends Error {}

/**
 * For "Your own setting" orders: rewrites the story for the customer's setting once,
 * proves the clue trail still works, and saves it so every later step and rebuild uses it.
 */
export async function prepareCustomSetting(order: Order, signal?: AbortSignal): Promise<Order> {
  if (!hasCustomSetting(order) || (await loadCustomEngine(order.id))) return order;
  const base = getEngine(order.story_id);
  if (!base) throw new NeedsReview(`Unknown story ${order.story_id}`);
  const resolved = resolveEngine(base, order.customisation);
  let feedback: string[] | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const reskin = await writeReskin(resolved, order.customisation, feedback, { signal });
    try {
      const custom = buildCustomEngine(resolved, reskin);
      await saveCustomEngine(order.id, custom);
      return getStore().updateOrder(order.id, {
        custom_title: custom.title,
        customisation: { ...order.customisation, dress_code: order.customisation.dress_code || custom.default_dress_code },
      });
    } catch (err) {
      if (!(err instanceof ReskinError)) throw err;
      feedback = err.problems;
    }
  }
  throw new NeedsReview(`Couldn't fit the story to the customer's setting: ${feedback?.slice(0, 8).join(" | ")}`);
}

type ProgressPatch = Partial<Omit<KitProgress, "started_at">>;
export type ReportProgress = (patch: ProgressPatch) => void;

/**
 * Saves progress for the kit page. Writes are queued, and a write that no longer
 * holds the lock is dropped so a finished order cannot be pulled back to "generating".
 */
function progressReporter(store: Store, orderId: string, token: string, ac: AbortController, initial?: KitProgress) {
  const now = new Date().toISOString();
  let current: KitProgress = initial ?? { step: "casting", started_at: now, reported_at: now };
  let chain: Promise<unknown> = Promise.resolve();
  const report: ReportProgress = (patch) => {
    current = mergeProgress(current, { ...current, ...patch, reported_at: new Date().toISOString() });
    const snapshot = current;
    chain = chain
      .then(async () => {
        const saved = await casIfToken(store, orderId, token, { progress: snapshot });
        if (!saved) {
          const cur = await store.getOrder(orderId);
          if (!cur || cur.generation?.token !== token) ac.abort();
        }
      })
      .catch(() => undefined);
  };
  if (!initial) report({});
  return { report, flush: () => chain };
}

function draftWriter(store: Store, orderId: string, token: string) {
  let chain: Promise<void> = Promise.resolve();
  const save = (partial: KitDraft) => {
    const run = chain.then(async () => {
      for (let i = 0; i < 8; i++) {
        const cur = await store.getOrder(orderId);
        if (!cur || cur.generation?.token !== token) throw new LostLock();
        const saved = await store.compareAndSwap(orderId, cur.updated_at, { draft: partial });
        if (saved) return;
      }
      throw new Error("Could not save the finished part of the kit.");
    });
    chain = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  };
  return { save, flush: () => chain };
}

// Every booklet is written at the same time; a kit has at most 20 guests.
const CONCURRENCY = 20;
async function mapLimit<T, R>(items: T[], fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        out[idx] = await fn(items[idx]);
      }
    }),
  );
  return out;
}

export type BuildKitOptions = {
  deadline?: number;
  signal?: AbortSignal;
  saveDraft?: (draft: KitDraft) => Promise<void>;
};

export async function buildKit(order: Order, report: ReportProgress = () => {}, options: BuildKitOptions = {}): Promise<Kit> {
  if (!getEngine(order.story_id)) throw new NeedsReview(`Unknown story ${order.story_id}`);
  const engine = await engineForOrder(order);
  const casting = castRoles(engine, order.guests, order.customisation, order.id);
  const deadline = options.deadline ?? Number.POSITIVE_INFINITY;
  const timeLeft = () => deadline - Date.now();
  const check = () => {
    if (options.signal?.aborted) throw new LostLock();
  };
  const persist = async (partial: KitDraft) => {
    if (options.saveDraft) await options.saveDraft(partial);
  };

  let names: CharacterNames | null =
    order.draft?.names && order.draft.names.length === order.guests.length ? order.draft.names : null;
  let shared: SharedContent | null = order.draft?.shared ?? null;
  let characters: CharacterContent[] = (order.draft?.characters ?? []).filter(
    (c) => c.role_id === casting.assignments[c.guest_id] && order.guests.some((g) => g.id === c.guest_id),
  );

  let feedback: Map<string, string> = new Map();

  check();
  if (!names) {
    names = await writeNames(engine, order.customisation, order.guests, casting, { signal: options.signal });
    await persist({ names });
  }

  const cast: NonNullable<KitProgress["cast"]> = order.guests.map((g) => ({
    guest_id: g.id,
    guest_name: g.name,
    character_name: nameFor(names!, g),
    tagline: characters.find((c) => c.guest_id === g.id)?.tagline,
  }));
  report({ step: "writing", cast: [...cast] });

  const finish = async (review_notes?: string): Promise<Kit> => {
    if (!shared) throw new Error("Shared scenes missing");
    await persist({ names: names!, shared, characters });
    return { order_id: order.id, engine_id: engine.id, casting, shared, characters, review_notes };
  };

  for (let round = 0; round < WRITE_ROUNDS; round++) {
    check();
    const toWrite = order.guests.filter((g) => !characters.find((c) => c.guest_id === g.id) || feedback.has(g.id));
    const needShared: boolean = shared === null || feedback.has("shared");
    if ((toWrite.length > 0 || needShared) && round > 0 && !shouldRewrite(timeLeft())) {
      throw new RetryLater("Saving finished booklets and continuing the rewrite.");
    }

    const [sharedRes, written]: [{ shared: SharedContent } | null, CharacterContent[]] = await Promise.all([
      needShared
        ? writeShared(engine, order.customisation, order.guests, casting, names, feedback.get("shared"), { signal: options.signal }).then(
            async (res) => {
              await persist({ shared: res.shared });
              return res;
            },
          )
        : Promise.resolve(null),
      mapLimit(toWrite, async (g) => {
        check();
        const ch = await writeCharacter(
          engine,
          order.customisation,
          g,
          casting.assignments[g.id],
          nameFor(names!, g),
          allNames(order, engine, names!, casting.assignments),
          feedback.get(g.id),
          names!.find((n) => n.guest_id === g.id)?.extras ?? [],
          { signal: options.signal },
        );
        await persist({ characters: [ch] });
        if (round === 0) {
          const i = cast.findIndex((x) => x.guest_id === g.id);
          if (i >= 0) cast[i] = { ...cast[i], tagline: ch.tagline };
          report({ cast: [...cast] });
        }
        return ch;
      }),
    ]);
    if (sharedRes) shared = sharedRes.shared;
    if (!shared) throw new Error("Shared scenes missing");
    characters = [...characters.filter((c) => !written.find((w) => w.guest_id === c.guest_id)), ...written];

    report({ step: "checking" });
    const problems = [...deterministicChecks(engine, order.guests, shared, characters, casting.assignments)];
    if (!problems.length && !shouldRunReview(timeLeft())) return finish();

    let review: ReviewResult = { pass: true, problems: [] };
    if (!problems.length) {
      check();
      review = await reviewKit(engine, order.guests, shared, characters, { signal: options.signal });
    }
    const reviewNotes = review.pass ? undefined : review.problems.map((p) => `${p.where}: ${p.problem}`).join(" | ").slice(0, 1500);
    // After the last rewrite, notes from the AI checker alone don't hold the kit back:
    // the structural checks passed, so the customer gets it and a person reviews the notes.
    if (!problems.length && (review.pass || round === WRITE_ROUNDS - 1 || !shouldRewrite(timeLeft()))) return finish(reviewNotes);

    if (problems.length && round === WRITE_ROUNDS - 1) {
      throw new NeedsReview(`Kit failed checks ${WRITE_ROUNDS} times: ${problems.map((p) => p.problem).join(" | ").slice(0, 900)}`);
    }
    if (problems.length && !shouldRewrite(timeLeft())) {
      throw new RetryLater(`Kit needs another writing pass: ${problems.map((p) => p.problem).join(" | ").slice(0, 500)}`);
    }
    feedback = groupProblems([...problems, ...review.problems], order.guests);
    report({ step: "polishing" });
  }
  throw new NeedsReview(`Kit failed checks ${WRITE_ROUNDS} times: ${[...feedback.values()].join(" | ").slice(0, 900)}`);
}

function allNames(order: Order, engine: Engine, names: CharacterNames, assignments: Record<string, string>) {
  return order.guests.map((g) => ({
    guest_id: g.id,
    character_name: nameFor(names, g),
    role: titleFor(engine, assignments[g.id]),
  }));
}

function nameFor(names: { guest_id: string; character_name: string }[], g: GuestInput) {
  return names.find((n) => n.guest_id === g.id)?.character_name ?? g.name;
}
function titleFor(e: Engine, roleId: string) {
  return (e.core_roles.find((r) => r.id === roleId)?.title ?? e.optional_roles.find((r) => r.id === roleId)?.title ?? roleId).replace(
    " (the killer)",
    "",
  );
}

function groupProblems(problems: { where: string; problem: string }[], guests: GuestInput[]) {
  const map = new Map<string, string>();
  for (const p of problems) {
    const key = guests.find((g) => p.where.includes(g.id)) ? guests.find((g) => p.where.includes(g.id))!.id : "shared";
    map.set(key, [map.get(key), p.problem].filter(Boolean).join("\n"));
  }
  return map;
}

/** Checks that don't need AI: everything present, names unique, secrets kept, no broken placeholders. */
export function deterministicChecks(
  e: Engine,
  guests: GuestInput[],
  shared: SharedContent,
  characters: CharacterContent[],
  assignments: Record<string, string>,
) {
  const problems: { where: string; problem: string }[] = [];
  for (const g of guests) {
    const ch = characters.find((c) => c.guest_id === g.id);
    if (!ch) problems.push({ where: g.id, problem: "Missing character booklet." });
    else if (ch.role_id !== assignments[g.id]) problems.push({ where: g.id, problem: "Booklet is for the wrong role." });
  }
  const names = characters.map((c) => c.character_name.trim().toLowerCase());
  if (new Set(names).size !== names.length) problems.push({ where: "shared", problem: "Two guests share a character name." });

  const killerId = e.killer_role;
  for (const ch of characters) {
    if (ch.role_id === killerId) continue;
    const text = JSON.stringify(ch).toLowerCase();
    if (text.includes("you are the killer") || text.includes("you killed"))
      problems.push({ where: ch.guest_id, problem: "An innocent guest's booklet says they are the killer." });
  }
  const killer = characters.find((c) => c.role_id === killerId);
  if (killer) {
    const missing = Object.keys(e.core_roles.find((r) => r.id === killerId)?.slot_rules ?? {}).filter(
      (k) => !killer.extras.find((x) => x.key === k && x.value.trim()),
    );
    if (missing.length) problems.push({ where: killer.guest_id, problem: `Missing extras: ${missing.join(", ")}.` });
  }
  for (const x of e.evidence) {
    const t = fillRolePlaceholders(x.content + x.title, characters);
    if (hasUnfilledPlaceholder(t)) problems.push({ where: "shared", problem: `Evidence ${x.id} has an unfilled name.` });
  }
  const sharedText = JSON.stringify(shared);
  if (hasUnfilledPlaceholder(sharedText)) problems.push({ where: "shared", problem: "Shared text has an unfilled {placeholder}." });
  if (UNFINISHED_TEXT.test(sharedText))
    problems.push({ where: "shared", problem: "Shared text has an unfinished placeholder passage. Write the real text." });
  for (const ch of characters) {
    if (UNFINISHED_TEXT.test(JSON.stringify(ch)))
      problems.push({ where: ch.guest_id, problem: "Booklet has an unfinished placeholder passage. Write the real text." });
  }
  return problems;
}

async function renderAndStore(order: Order, kit: Kit) {
  const store = getStore();
  const engine = await engineForOrder(order);
  const photos: Record<string, Buffer | undefined> = {};
  await Promise.all(
    order.guests.map(async (g) => {
      if (g.photo_key) photos[g.id] = (await store.getFile("photos", g.photo_key)) ?? undefined;
    }),
  );
  const files = await renderKit({
    engine,
    title: order.custom_title ?? applyCustomisation(engine.title_template, order.customisation),
    c: order.customisation,
    shared: kit.shared,
    characters: kit.characters,
    guests: order.guests,
    photos,
    roleTitle: (id) => engine.core_roles.find((r) => r.id === id)?.title ?? engine.optional_roles.find((r) => r.id === id)?.title ?? id,
  });
  const out = [];
  for (const f of files) {
    const key = `${order.id}/${f.name}`;
    await store.putFile("kits", key, f.data, f.contentType);
    out.push({ key, name: f.name, label: f.label });
  }
  await store.putFile("kits", `${order.id}/kit.json`, Buffer.from(JSON.stringify(kit, null, 2)), "application/json");
  return out;
}

/** Loads the saved kit.json for an order, if present. */
export async function loadStoredKit(orderId: string): Promise<Kit | null> {
  const buf = await getStore().getFile("kits", `${orderId}/kit.json`);
  if (!buf) return null;
  try {
    return JSON.parse(buf.toString("utf8")) as Kit;
  } catch {
    return null;
  }
}

/** Applies customer edits to a delivered kit and re-renders all PDFs and guest ZIP files. */
export async function personaliseOrderKit(
  orderId: string,
  edits: import("./kit-personalise").KitPersonalisationInput,
): Promise<{ order: Order; kit: Kit }> {
  const { applyKitPersonalisation } = await import("./kit-personalise");
  const store = getStore();
  const order = await store.getOrder(orderId);
  if (!order) throw new Error("Order not found");
  if (order.status !== "delivered" || order.personal_data_deleted) {
    throw new Error("This kit can't be personalised right now.");
  }
  const existingKit = await loadStoredKit(orderId);
  if (!existingKit) throw new Error("Kit content not found.");

  const { order: nextOrder, kit: nextKit } = applyKitPersonalisation(order, existingKit, edits);
  const files = await renderAndStore(nextOrder, nextKit);
  const saved = await store.updateOrder(orderId, {
    guests: nextOrder.guests,
    customisation: nextOrder.customisation,
    kit_files: files,
  });
  return { order: saved, kit: nextKit };
}
