import { getEngine, resolveEngine, fillRolePlaceholders, hasUnfilledPlaceholder, applyCustomisation } from "./engines";
import { castRoles } from "./casting";
import { writeNames, writeShared, writeCharacter, reviewKit, writeReskin } from "./writer";
import { buildCustomEngine, engineForOrder, hasCustomSetting, loadCustomEngine, ReskinError, saveCustomEngine } from "./custom-setting";
import { renderKit } from "./pdf/render";
import { getStore } from "./store";
import { sendKitEmail, sendAdminAlert, emailEnabled } from "./email";
import type { CharacterContent, Engine, GuestInput, Kit, KitProgress, Order, ReviewResult, SharedContent } from "./types";

const MAX_ATTEMPTS = 3;
/** First draft plus up to two rewrites of only the parts the checks flagged. */
const WRITE_ROUNDS = 3;
/** Words a writer leaves behind when it didn't finish a passage. */
const UNFINISHED_TEXT = /\bplaceholder\b|\bTODO\b|\bTBD\b|lorem ipsum|\[insert\b/i;

/** Runs a paid order from casting to delivered email. Safe to call more than once. */
export async function processOrder(orderId: string): Promise<Order> {
  const store = getStore();
  let order = await store.getOrder(orderId);
  if (!order) throw new Error(`Order ${orderId} not found`);
  if (order.status !== "paid" && order.status !== "generating") return order;
  if (order.attempts >= MAX_ATTEMPTS) {
    return store.updateOrder(orderId, { status: "needs_review", error: "Too many attempts" });
  }

  order = await store.updateOrder(orderId, { status: "generating", attempts: order.attempts + 1, error: undefined });

  const progress = progressReporter(orderId);
  try {
    await progress.flush(); // the first progress write must land before the order is updated below
    order = await prepareCustomSetting(order);
    const kit = await buildKit(order, progress.report);
    progress.report({ step: "printing" });
    await progress.flush();
    const files = await renderAndStore(order, kit);
    order = await store.updateOrder(orderId, { kit_files: files, status: "delivered", error: kit.review_notes, email_sent: false });
    // The kit is delivered on the page either way, so an email problem must never undo that.
    try {
      if (emailEnabled()) {
        await sendKitEmail(order);
        order = await store.updateOrder(orderId, { email_sent: true });
      }
    } catch (err) {
      console.error("Kit email failed", orderId, err);
    }
    if (kit.review_notes) await sendAdminAlert(order, `Delivered, but please check: ${kit.review_notes}`).catch(() => undefined);
    return order;
  } catch (err) {
    await progress.flush(); // so a late progress write can't overwrite the status below
    const message = err instanceof Error ? err.message : String(err);
    const status = order.attempts >= MAX_ATTEMPTS || err instanceof NeedsReview ? "needs_review" : "paid";
    order = await store.updateOrder(orderId, { status, error: message });
    if (status === "needs_review") await sendAdminAlert(order, message);
    return order;
  }
}

export class NeedsReview extends Error {}

/**
 * For "Your own setting" orders: rewrites the story for the customer's setting once,
 * proves the clue trail still works, and saves it so every later step and rebuild uses it.
 */
export async function prepareCustomSetting(order: Order): Promise<Order> {
  if (!hasCustomSetting(order) || (await loadCustomEngine(order.id))) return order;
  const base = getEngine(order.story_id);
  if (!base) throw new NeedsReview(`Unknown story ${order.story_id}`);
  const resolved = resolveEngine(base, order.customisation);
  let feedback: string[] | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const reskin = await writeReskin(resolved, order.customisation, feedback);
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
 * Saves progress for the kit page. Writes are queued one at a time so they
 * never race each other, and a failed write never stops the kit.
 */
function progressReporter(orderId: string) {
  const store = getStore();
  let current: KitProgress = { step: "casting", started_at: new Date().toISOString() };
  let chain: Promise<unknown> = Promise.resolve();
  const report: ReportProgress = (patch) => {
    current = { ...current, ...patch };
    const snapshot = current;
    chain = chain.then(() => store.updateOrder(orderId, { progress: snapshot })).catch(() => undefined);
  };
  report({});
  return { report, flush: () => chain };
}

// Every booklet is written at the same time; a kit has at most 16 guests.
const CONCURRENCY = 16;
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

export async function buildKit(order: Order, report: ReportProgress = () => {}): Promise<Kit> {
  if (!getEngine(order.story_id)) throw new NeedsReview(`Unknown story ${order.story_id}`);
  const engine = await engineForOrder(order);
  const casting = castRoles(engine, order.guests, order.customisation, order.id);

  let feedback: Map<string, string> = new Map();
  let shared: SharedContent | null = null;
  let characters: CharacterContent[] = [];

  // Names come first so the shared scenes and every booklet can be written in parallel and agree.
  const names = await writeNames(engine, order.customisation, order.guests, casting);
  const allNames = order.guests.map((g) => ({
    guest_id: g.id,
    character_name: nameFor(names, g),
    role: titleFor(engine, casting.assignments[g.id]),
  }));
  const cast: NonNullable<KitProgress["cast"]> = order.guests.map((g) => ({
    guest_id: g.id,
    guest_name: g.name,
    character_name: nameFor(names, g),
  }));
  report({ step: "writing", cast: [...cast] });

  for (let round = 0; round < WRITE_ROUNDS; round++) {
    const toWrite = order.guests.filter((g) => !characters.find((c) => c.guest_id === g.id) || feedback.has(g.id));
    const needShared: boolean = shared === null || feedback.has("shared");
    const [sharedRes, written]: [{ shared: SharedContent } | null, CharacterContent[]] = await Promise.all([
      needShared
        ? writeShared(engine, order.customisation, order.guests, casting, names, feedback.get("shared"))
        : Promise.resolve(null),
      mapLimit(toWrite, async (g) => {
        const ch = await writeCharacter(engine, order.customisation, g, casting.assignments[g.id], nameFor(names, g), allNames, feedback.get(g.id), names.find((n) => n.guest_id === g.id)?.extras);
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
    let review: ReviewResult = { pass: true, problems: [] };
    if (!problems.length) review = await reviewKit(engine, order.guests, shared, characters);
    if (!problems.length && (review.pass || round === WRITE_ROUNDS - 1)) {
      // After the last rewrite, notes from the AI checker alone don't hold the kit back:
      // the structural checks passed, so the customer gets it and a person reviews the notes.
      const review_notes = review.pass ? undefined : review.problems.map((p) => `${p.where}: ${p.problem}`).join(" | ").slice(0, 1500);
      return { order_id: order.id, engine_id: engine.id, casting, shared, characters, review_notes };
    }
    problems.push(...review.problems);
    feedback = groupProblems(problems, order.guests);
    report({ step: "polishing" });
  }
  throw new NeedsReview(`Kit failed checks ${WRITE_ROUNDS} times: ${[...feedback.values()].join(" | ").slice(0, 900)}`);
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
