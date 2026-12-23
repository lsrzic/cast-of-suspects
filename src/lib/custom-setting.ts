// "Your own setting": moves a tested story to a place the customer describes.
//
// Only the words change. Every id, time, evidence link, alibi and the killer stay
// exactly as in the tested story, so the clue trail still has one answer.
// The rewritten story is saved next to the kit and reused for rebuilds.

import { checkEngine } from "./engine-check";
import { applyCustomisation, getEngine, resolveEngine } from "./engines";
import { getStore } from "./store";
import type { Engine, Order } from "./types";

/** Text in the story that may be rewritten for a new setting. Numbers in a path are written as `*`. */
const REWRITABLE = [
  "title_template",
  "tagline",
  "blurb",
  "setting.place",
  "setting.occasion",
  "host_intro",
  "victim.description",
  "victim.cause",
  "timeline.*.event",
  "core_roles.*.title",
  "core_roles.*.summary",
  "core_roles.*.fixed_facts.*",
  "core_roles.*.secret",
  "core_roles.*.killer_guidance",
  "core_roles.*.slot_rules.*",
  "core_roles.*.reveals.*.*",
  "optional_roles.*.title",
  "optional_roles.*.secret",
  "optional_roles.*.witness",
  "evidence.*.title",
  "evidence.*.content",
  "solution.motive",
  "solution.reasoning.*",
  "votes.*.question",
  "votes.*.options.*.label",
  "votes.*.options.*.scene",
  "votes.*.options.*.bonus_evidence.title",
  "votes.*.options.*.bonus_evidence.content",
];

const patterns = REWRITABLE.map((p) => new RegExp(`^${p.replaceAll(".", "\\.").replaceAll("*", "[^.]+")}$`));
const isRewritable = (path: string) => patterns.some((re) => re.test(path));

export type TextItem = { path: string; text: string };

/** Every rewritable piece of text in a story, with its path. */
export function rewritableTexts(e: Engine): TextItem[] {
  const out: TextItem[] = [];
  const walk = (v: unknown, path: string) => {
    if (typeof v === "string") {
      if (isRewritable(path)) out.push({ path, text: v });
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, path ? `${path}.${i}` : String(i)));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  walk(e, "");
  return out;
}

export type Reskin = {
  title: string;
  tagline: string;
  dress_code: string;
  locations: { from: string; to: string }[];
  texts: TextItem[];
};

const placeholders = (t: string) => [...t.matchAll(/\{\w+\.\w+\}/g)].map((m) => m[0]).sort().join(" ");
const times = (t: string) => [...t.matchAll(/\b\d{1,2}[:.]\d{2}\b/g)].map((m) => m[0].replace(".", ":")).sort().join(" ");

/** Problems that would stop a rewritten story being used. Empty means it's safe. */
export function reskinProblems(e: Engine, r: Reskin): string[] {
  const problems: string[] = [];
  if (!r.title.trim()) problems.push("The new title is empty.");

  const locs = e.setting.locations;
  const mapped = new Map(r.locations.map((l) => [l.from, l.to.trim()]));
  for (const l of locs) if (!mapped.get(l)) problems.push(`Location "${l}" needs a new name.`);
  const newNames = locs.map((l) => mapped.get(l)?.toLowerCase()).filter(Boolean);
  if (new Set(newNames).size !== newNames.length) problems.push("Two locations were given the same new name.");

  const given = new Map<string, string>();
  for (const t of r.texts) given.set(t.path, t.text);
  for (const orig of rewritableTexts(e)) {
    const next = given.get(orig.path);
    if (next === undefined || !next.trim()) {
      problems.push(`${orig.path}: missing.`);
      continue;
    }
    if (placeholders(next) !== placeholders(orig.text))
      problems.push(`${orig.path}: keep exactly these placeholders: ${placeholders(orig.text) || "none"}.`);
    if (times(next) !== times(orig.text)) problems.push(`${orig.path}: keep exactly these times: ${times(orig.text) || "none"}.`);
  }
  return problems;
}

/** Puts the rewritten words into a copy of the story. Ids, times and clue links are untouched. */
export function applyReskin(e: Engine, r: Reskin): Engine {
  const next = structuredClone(e) as unknown as Record<string, unknown>;
  for (const { path, text } of r.texts) {
    if (!isRewritable(path)) continue;
    const parts = path.split(".");
    let node = next as Record<string, unknown>;
    for (const p of parts.slice(0, -1)) {
      node = node?.[p] as Record<string, unknown>;
      if (!node) break;
    }
    const last = parts[parts.length - 1];
    if (node && typeof node[last] === "string") node[last] = text;
  }
  const out = next as unknown as Engine;
  const loc = new Map(r.locations.map((l) => [l.from, l.to.trim()]));
  const rename = (l: string) => loc.get(l) ?? l;
  out.setting = { ...out.setting, locations: e.setting.locations.map(rename) };
  out.scene = rename(e.scene);
  out.core_roles = out.core_roles.map((role, i) => ({
    ...role,
    location_at_time_of_death: rename(e.core_roles[i].location_at_time_of_death),
  }));
  out.title = r.title.trim();
  out.title_template = r.title.trim();
  out.tagline = r.tagline.trim() || out.tagline;
  out.default_dress_code = r.dress_code.trim() || out.default_dress_code;
  return out;
}

/** Applies a rewrite and proves the clue trail still works. Throws with the reasons if not. */
export function buildCustomEngine(e: Engine, r: Reskin): Engine {
  const problems = reskinProblems(e, r);
  if (problems.length) throw new ReskinError(problems);
  const out = applyReskin(e, r);
  const logic = checkEngine(out);
  if (logic.length) throw new ReskinError(logic);
  return out;
}

export class ReskinError extends Error {
  constructor(public problems: string[]) {
    super(`The new setting didn't fit the story: ${problems.slice(0, 8).join(" | ")}`);
  }
}

/** A quick stand-in rewrite for development, used when no AI key is set. */
export function mockReskin(e: Engine, setting: string): Reskin {
  const short = setting.split(/[.,;\n]/)[0].trim().slice(0, 50) || "your own setting";
  return {
    title: `Murder at ${short}`,
    tagline: `${e.tagline} Now set at ${short}.`,
    dress_code: "",
    locations: e.setting.locations.map((l) => ({ from: l, to: l })),
    texts: rewritableTexts(e).map((t) =>
      t.path === "setting.place" ? { ...t, text: `${setting.trim()} (moved from: ${t.text})` } : t,
    ),
  };
}

// ---------- Orders ----------

const engineKey = (orderId: string) => `${orderId}/engine.json`;

export const hasCustomSetting = (order: Order) => !!order.customisation.custom_setting?.trim();

/**
 * The story an order is played on, with the buyer's names filled in.
 * For "Your own setting" orders this is the rewritten story saved when the kit was written.
 */
export async function engineForOrder(order: Order): Promise<Engine> {
  const base = getEngine(order.story_id);
  if (!base) throw new Error(`Unknown story ${order.story_id}`);
  const resolved = resolveEngine(base, order.customisation);
  if (!hasCustomSetting(order)) return resolved;
  const saved = await loadCustomEngine(order.id);
  if (!saved) throw new Error("The story for this setting hasn't been written yet.");
  return saved;
}

export async function loadCustomEngine(orderId: string): Promise<Engine | null> {
  const buf = await getStore().getFile("kits", engineKey(orderId));
  if (!buf) return null;
  try {
    return JSON.parse(buf.toString("utf8")) as Engine;
  } catch {
    return null;
  }
}

export async function saveCustomEngine(orderId: string, e: Engine) {
  await getStore().putFile("kits", engineKey(orderId), Buffer.from(JSON.stringify(e, null, 2)), "application/json");
}

/** The kit's title as the customer sees it. */
export function orderTitle(order: Order): string {
  if (order.custom_title) return order.custom_title;
  const e = getEngine(order.story_id);
  return e ? applyCustomisation(e.title_template, order.customisation) : "Your murder mystery";
}
