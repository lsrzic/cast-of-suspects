import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { formatPartyDate } from "../src/lib/dates";
import { canonicalStoryId, defaultCustomisation, getEngine } from "../src/lib/engines";
import { getStoryArt } from "../src/lib/story-art";
import {
  LOCK_STALE_MS,
  applyOrderPatch,
  freshLock,
  isTakingLong,
  kitProgressView,
  mergeProgress,
  needsResume,
  progressPercent,
  shouldRewrite,
  shouldRunReview,
} from "../src/lib/generation";
import { claimGeneration, buildKit } from "../src/lib/pipeline";
import { createLocalStore } from "../src/lib/store";
import { renderAdminAlert } from "../src/lib/email";
import { WRITER_LIMITS } from "../src/lib/writer";
import type { GuestInput, KitProgress, Order } from "../src/lib/types";

process.env.WRITER = "mock";

function guests(n: number): GuestInput[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `g${i + 1}`,
    name: `Guest ${i + 1}`,
    pronouns: i % 2 ? "he/him" : "she/her",
    age_band: "adult" as const,
    job: "teacher",
    hobby: "bowls",
    habit: "always early",
    in_joke: "the pavlova",
    protected_from_killer: false,
    prefers_small_role: false,
  }));
}

function sampleOrder(over: Partial<Order> = {}): Order {
  const engine = getEngine("a-very-kiwi-christmas-murder")!;
  const now = "2026-12-16T08:58:00.000Z";
  return {
    id: "order-1",
    created_at: now,
    updated_at: now,
    status: "paid",
    email: "host@example.com",
    story_id: engine.id,
    customisation: { ...defaultCustomisation(engine), party_date: "2026-12-24" },
    guests: guests(engine.players.min),
    amount_cents: 1999,
    currency: "nzd",
    attempts: 0,
    ...over,
  };
}

const castOf = (tagged: number, total = 6): NonNullable<KitProgress["cast"]> =>
  Array.from({ length: total }, (_, i) => ({
    guest_id: `g${i + 1}`,
    guest_name: `Guest ${i + 1}`,
    character_name: `Guest ${i + 1} Brightwater`,
    tagline: i < tagged ? "Suspect by night." : undefined,
  }));

test("the stuck-bar percentages match 5 of 6 and 1 of 6", () => {
  assert.equal(progressPercent("writing", 5, 6), 61);
  assert.equal(progressPercent("writing", 1, 6), 24);
  assert.equal(progressPercent("polishing", 5, 6), 85);
});

test("a later writing update cannot pull the bar backwards", () => {
  const ahead: KitProgress = { step: "writing", started_at: "t0", reported_at: "t1", cast: castOf(5) };
  const restart: KitProgress = { step: "writing", started_at: "t2", reported_at: "t3", cast: castOf(1, 1) };
  const merged = mergeProgress(ahead, restart);
  assert.equal(progressPercent(merged.step, merged.cast!.filter((c) => c.tagline).length, 6), 61);
  assert.equal(merged.cast!.filter((c) => c.tagline).length, 5);
  assert.equal(merged.reported_at, "t1");

  const polishing: KitProgress = { step: "polishing", started_at: "t0", reported_at: "t1", cast: castOf(6) };
  const back = mergeProgress(polishing, restart);
  assert.equal(back.step, "polishing");
  assert.equal(back.cast!.length, 6);
});

test("a progress-only save keeps a delivered order delivered", () => {
  const delivered = sampleOrder({
    status: "delivered",
    email_sent: true,
    attempts: 1,
    progress: { step: "printing", started_at: "t0", reported_at: "t1", cast: castOf(6) },
  });
  const next = applyOrderPatch(delivered, {
    progress: { step: "writing", started_at: "t9", reported_at: "t9", cast: castOf(1, 1) },
  });
  assert.equal(next.status, "delivered");
  assert.equal(next.email_sent, true);
  assert.equal(next.attempts, 1);
  assert.equal(next.progress?.step, "printing");
});

test("finished booklets are kept when a draft is saved again", () => {
  const cur = sampleOrder();
  const first = applyOrderPatch(cur, {
    draft: { characters: [{ guest_id: "g1", role_id: "host", character_name: "Ada", tagline: "KEEP", intro: "", relationship_to_victim: "", costume_tip: "", rounds: [], in_joke_moment: "", invitation_teaser: "", extras: [] }] },
  });
  const second = applyOrderPatch(first, {
    draft: { characters: [{ guest_id: "g2", role_id: "host", character_name: "Bea", tagline: "new", intro: "", relationship_to_victim: "", costume_tip: "", rounds: [], in_joke_moment: "", invitation_teaser: "", extras: [] }] },
  });
  const ids = (second.draft?.characters ?? []).map((c) => c.guest_id).sort();
  assert.deepEqual(ids, ["g1", "g2"]);
  assert.equal(second.draft?.characters?.find((c) => c.guest_id === "g1")?.tagline, "KEEP");
});

test("party dates match the PDF wording", () => {
  assert.equal(formatPartyDate("2026-12-24"), "Thursday, 24 December 2026");
});

test("the old Christmas address still finds the renamed story", () => {
  assert.equal(canonicalStoryId("silent-night-in-the-backyard"), "a-very-kiwi-christmas-murder");
  const engine = getEngine("silent-night-in-the-backyard");
  assert.equal(engine?.id, "a-very-kiwi-christmas-murder");
  assert.equal(engine?.title, "A Very Kiwi Christmas Murder");
  assert.equal(getStoryArt("silent-night-in-the-backyard").image, "/images/stories/a-very-kiwi-christmas-murder.jpg");
  assert.equal(getEngine("a-very-kiwi-christmas-murder")?.id, "a-very-kiwi-christmas-murder");
});

test("the admin alert links to /admin without the key", () => {
  process.env.ADMIN_KEY = "super-secret-admin-key";
  const html = renderAdminAlert(sampleOrder(), "Delivered, but please check: a note");
  assert.equal(html.includes("super-secret-admin-key"), false);
  assert.equal(html.includes("key="), false);
  assert.match(html, /href="[^"]*\/admin"/);
});

test("model calls cannot consume the whole Hobby time limit", () => {
  assert.equal(WRITER_LIMITS.reviewRetries, 0);
  assert.ok(WRITER_LIMITS.writeTimeoutMs * (WRITER_LIMITS.writeRetries + 1) <= 160_000);
  assert.ok(WRITER_LIMITS.reviewTimeoutMs <= 45_000);
  assert.equal(shouldRunReview(49_000), false);
  assert.equal(shouldRunReview(50_000), true);
  assert.equal(shouldRewrite(79_000), false);
});

test("a stalled bar asks for a resume and a live run does not", () => {
  const now = Date.parse("2026-12-16T09:00:00.000Z");
  const writing = sampleOrder({
    status: "generating",
    progress: { step: "polishing", started_at: "2026-12-16T08:58:00.000Z", reported_at: "2026-12-16T08:58:30.000Z" },
    generation: freshLock(1, "tok", new Date(now)),
  });
  assert.equal(isTakingLong(writing, now + 70_000), true);
  assert.equal(needsResume(writing, now + 70_000), false);
  assert.equal(needsResume(writing, now + LOCK_STALE_MS + 1000), true);
  const view = kitProgressView(writing, now + 70_000);
  assert.equal(view.stale, true);
  assert.equal(view.percent, 85);
});

test("only one run can claim an order, and a stale lock can be taken over", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "kit-lock-"));
  try {
    const store = createLocalStore(dir);
    const order = sampleOrder({ id: "claim-1" });
    await store.createOrder(order);
    const [a, b] = await Promise.all([claimGeneration(order.id, store), claimGeneration(order.id, store)]);
    const won = [a, b].filter((x) => x);
    assert.equal(won.length, 1);
    assert.equal(won[0]!.order.attempts, 1);
    assert.equal(won[0]!.order.status, "generating");

    const held = await store.getOrder(order.id);
    assert.ok(held?.generation);
    await store.compareAndSwap(order.id, held!.updated_at, {
      generation: { ...held!.generation!, heartbeat_at: new Date(Date.now() - LOCK_STALE_MS - 5000).toISOString() },
    });
    const again = await claimGeneration(order.id, store);
    assert.ok(again);
    assert.notEqual(again!.token, won[0]!.token);
    assert.equal(again!.order.attempts, 2);
    assert.equal(await claimGeneration(order.id, store), null);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("a late progress write cannot overwrite delivery", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "kit-patch-"));
  try {
    const store = createLocalStore(dir);
    const order = sampleOrder({ id: "patch-1", progress: { step: "writing", started_at: "t0", reported_at: "t1", cast: castOf(5) } });
    await store.createOrder(order);
    const version = (await store.getOrder(order.id))!.updated_at;
    const [delivered, late] = await Promise.all([
      store.compareAndSwap(order.id, version, { status: "delivered", email_sent: true, attempts: 1 }),
      store.compareAndSwap(order.id, version, { progress: { step: "writing", started_at: "t0", reported_at: "t2", cast: castOf(1, 1) } }),
    ]);
    assert.equal([delivered, late].filter(Boolean).length, 1);
    const saved = await store.getOrder(order.id);
    if (delivered) {
      assert.equal(saved?.status, "delivered");
      assert.equal(saved?.email_sent, true);
    }
    await store.updateOrder(order.id, { progress: { step: "casting", started_at: "t9", reported_at: "t9", cast: [] } });
    const after = await store.getOrder(order.id);
    assert.equal(after?.status, saved?.status);
    assert.equal(after?.email_sent, saved?.email_sent);
    assert.ok((after?.progress?.cast?.filter((c) => c.tagline).length ?? 0) >= 5 || after?.progress?.step === "printing" || after?.progress?.step === "writing");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("a resume keeps booklets that were already written", async () => {
  const order = sampleOrder({ id: "resume-kit", story_id: "silent-night-in-the-backyard" });
  const first = await buildKit(order);
  assert.equal(first.engine_id, "a-very-kiwi-christmas-murder");
  assert.equal(first.characters.length, order.guests.length);
  const kept = { ...first.characters[0], tagline: "KEEP THIS TAGLINE" };
  const second = await buildKit({
    ...order,
    draft: {
      names: first.characters.map((c) => ({ guest_id: c.guest_id, character_name: c.character_name, extras: c.extras })),
      shared: first.shared,
      characters: [kept, ...first.characters.slice(1, -1)],
    },
  });
  assert.equal(second.characters.find((c) => c.guest_id === kept.guest_id)?.tagline, "KEEP THIS TAGLINE");
  assert.equal(second.characters.length, order.guests.length);
  assert.equal(second.engine_id, "a-very-kiwi-christmas-murder");
});
