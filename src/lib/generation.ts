import type { CharacterContent, GenerationLock, KitDraft, KitProgress, Order, SharedContent } from "./types";

/** A live run heartbeats well inside this. After it, another run may take over. */
export const LOCK_STALE_MS = 90_000;
/** How long the bar can sit still before the kit page says it's taking longer. */
export const PROGRESS_STALE_MS = 60_000;
export const HEARTBEAT_MS = 20_000;
/**
 * Stop writing before the Hobby 300s limit so we can save and hand off,
 * leaving time to print the PDFs in the same invocation when the writing is done.
 */
export const GENERATION_BUDGET_MS = 250_000;
/** Optional AI review is skipped when less than this remains. Structural checks still run. */
export const REVIEW_MIN_MS = 50_000;
/**
 * A rewrite needs a full writing attempt (timeout × tries) plus room to print.
 * If this invocation is shorter than that, it saves and continues on the next one
 * instead of being killed at the Hobby limit mid-rewrite.
 */
export const REWRITE_MIN_MS = 180_000;
/** Includes the first run and every resume. Keeps a broken order from calling the model forever. */
export const MAX_GENERATION_CLAIMS = 6;

const STEP_RANK: Record<KitProgress["step"], number> = {
  casting: 0,
  writing: 1,
  checking: 2,
  polishing: 3,
  printing: 4,
};

export class LostLock extends Error {
  constructor() {
    super("Generation lock lost");
    this.name = "LostLock";
  }
}

/** The run stopped cleanly (out of time, or a retryable error) and another invocation should continue. */
export class RetryLater extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RetryLater";
  }
}

export function progressPercent(step: KitProgress["step"], written: number, total: number): number {
  if (step === "casting") return 8;
  if (step === "writing") return 15 + Math.round((total ? written / total : 0) * 55);
  if (step === "checking") return 75;
  if (step === "polishing") return 85;
  return 95;
}

export function progressLabel(step: KitProgress["step"], written: number, total: number): string {
  if (step === "casting") return "Casting your guests...";
  if (step === "writing") return `Writing character booklets (${written} of ${total})...`;
  if (step === "checking") return "Checking every clue adds up...";
  if (step === "polishing") return "Polishing a few details...";
  return "Printing your PDFs...";
}

function writtenCount(cast: KitProgress["cast"]): number {
  return (cast ?? []).filter((c) => c.tagline).length;
}

function mergeCast(prev?: KitProgress["cast"], next?: KitProgress["cast"]): KitProgress["cast"] {
  if (!next?.length) return prev;
  if (!prev?.length) return next;
  const byId = new Map(prev.map((c) => [c.guest_id, c]));
  for (const c of next) {
    const old = byId.get(c.guest_id);
    if (!old) byId.set(c.guest_id, c);
    else
      byId.set(c.guest_id, {
        ...old,
        ...c,
        guest_name: c.guest_name || old.guest_name,
        character_name: c.character_name || old.character_name,
        tagline: c.tagline || old.tagline,
      });
  }
  const seen = new Set<string>();
  const out = [];
  for (const c of [...prev, ...next]) {
    if (seen.has(c.guest_id)) continue;
    seen.add(c.guest_id);
    const merged = byId.get(c.guest_id);
    if (merged) out.push(merged);
  }
  return out;
}

/**
 * Progress on the kit page only moves forward. A second run used to replace
 * "5 of 6" (61%) with "1 of 6" (24%) because it saved a fresh cast over the first.
 */
export function mergeProgress(prev: KitProgress | undefined, next: KitProgress): KitProgress {
  if (!prev) return next;
  const cast = mergeCast(prev.cast, next.cast);
  const step = STEP_RANK[next.step] >= STEP_RANK[prev.step] ? next.step : prev.step;
  const moved = step !== prev.step || writtenCount(cast) > writtenCount(prev.cast) || (cast?.length ?? 0) > (prev.cast?.length ?? 0);
  return {
    step,
    started_at: prev.started_at || next.started_at,
    reported_at: moved ? (next.reported_at ?? new Date().toISOString()) : (prev.reported_at ?? prev.started_at),
    cast,
  };
}

export function mergeDraft(prev: KitDraft | undefined, next: KitDraft | undefined): KitDraft | undefined {
  if (!next) return prev;
  if (!prev) return next;
  const byId = new Map<string, CharacterContent>();
  for (const c of prev.characters ?? []) byId.set(c.guest_id, c);
  for (const c of next.characters ?? []) byId.set(c.guest_id, c);
  const shared: SharedContent | undefined = next.shared ?? prev.shared;
  const names = next.names?.length ? next.names : prev.names;
  return {
    ...(names ? { names } : {}),
    ...(shared ? { shared } : {}),
    characters: [...byId.values()],
  };
}

/** Field-wise merge. A progress-only patch cannot put back an older status, attempt count or email flag. */
export function applyOrderPatch(cur: Order, patch: Partial<Order>): Order {
  const next: Order = { ...cur, ...patch, updated_at: new Date().toISOString() };
  if (patch.progress) next.progress = mergeProgress(cur.progress, patch.progress);
  if ("draft" in patch) {
    if (patch.draft) next.draft = mergeDraft(cur.draft, patch.draft);
    else delete next.draft;
  }
  if ("generation" in patch && patch.generation == null) delete next.generation;
  if ("error" in patch && patch.error == null) delete next.error;
  if ("progress" in patch && patch.progress == null) delete next.progress;
  return next;
}

export function lockIsBusy(order: Order, now = Date.now()): boolean {
  if (order.status !== "generating") return false;
  const beat = order.generation?.heartbeat_at;
  if (!beat) return false;
  return now - new Date(beat).getTime() < LOCK_STALE_MS;
}

export function nextClaimCount(order: Order): number {
  return Math.max(order.generation?.claims ?? 0, order.attempts) + 1;
}

export function isTakingLong(order: Order, now = Date.now()): boolean {
  if (order.status !== "paid" && order.status !== "generating") return false;
  const stamp = order.progress?.reported_at ?? order.progress?.started_at ?? order.updated_at;
  return now - new Date(stamp).getTime() > PROGRESS_STALE_MS;
}

/** True when nobody is actively writing this kit, so the page may start a resume. */
export function needsResume(order: Order, now = Date.now()): boolean {
  if (order.status === "paid") return true;
  if (order.status !== "generating") return false;
  return !lockIsBusy(order, now);
}

export function shouldRunReview(timeLeftMs: number): boolean {
  return timeLeftMs >= REVIEW_MIN_MS;
}

export function shouldRewrite(timeLeftMs: number): boolean {
  return timeLeftMs >= REWRITE_MIN_MS;
}

export function freshLock(claims: number, token: string, now = new Date()): GenerationLock {
  return { token, heartbeat_at: now.toISOString(), claims };
}

export function kitProgressView(order: Order, now = Date.now()) {
  const cast = order.progress?.cast ?? [];
  const written = writtenCount(cast);
  const total = cast.length || order.guests.length;
  const step = order.progress?.step ?? "casting";
  return {
    step,
    cast,
    written,
    total,
    percent: progressPercent(step, written, total),
    label: progressLabel(step, written, total),
    stale: isTakingLong(order, now),
    resume: needsResume(order, now),
  };
}
