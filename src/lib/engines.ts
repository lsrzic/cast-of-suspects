import type { CharacterContent, Customisation, Engine } from "./types";
import { PRICING } from "./site";
import pukeko from "../../engines/death-at-pukeko-bay.json";
import vineyard from "../../engines/till-death-at-the-vineyard.json";
import skiLodge from "../../engines/snowed-in-at-the-lodge.json";
import christmas from "../../engines/a-very-kiwi-christmas-murder.json";

export const ENGINES: Engine[] = [christmas, pukeko, vineyard, skiLodge] as unknown as Engine[];

/** Orders placed before the Christmas story was renamed still store the old id. */
const LEGACY_STORY_IDS: Record<string, string> = {
  "silent-night-in-the-backyard": "a-very-kiwi-christmas-murder",
};

export function canonicalStoryId(id: string): string {
  return LEGACY_STORY_IDS[id] ?? id;
}

export function getEngine(id: string): Engine | undefined {
  const canonical = canonicalStoryId(id);
  return ENGINES.find((e) => e.id === canonical);
}

const PRONOUNS = {
  he: { he: "he", his: "his", him: "him", He: "He", His: "His" },
  she: { he: "she", his: "her", him: "her", He: "She", His: "Her" },
  they: { he: "they", his: "their", him: "them", He: "They", His: "Their" },
} as const;

/** Default customisation values for an engine. */
export function defaultCustomisation(engine: Engine): Customisation {
  const d = Object.fromEntries(engine.customisable.map((c) => [c.key, c.default]));
  return {
    venue_name: d.venue_name ?? "",
    area_name: d.area_name ?? "",
    victim_name: d.victim_name ?? engine.victim.defaults.name,
    victim_short: d.victim_short ?? engine.victim.defaults.short,
    victim_pronoun: (d.victim_pronoun as Customisation["victim_pronoun"]) ?? "he",
    pet: "",
    dinner_menu: "",
    dress_code: d.dress_code ?? engine.default_dress_code,
    tone: "cosy",
    killer_guest_id: "random",
    host_plays_detective: true,
    allow_couple_romance: false,
    party_date: "",
    party_time: "7:00 pm",
    party_address: "",
    host_name: "",
    invite_message: "",
    extra_family_details: "",
  };
}

/** Replace {victim.*}, {venue.name}, {area.name} with the buyer's choices. */
export function applyCustomisation(text: string, c: Customisation): string {
  const p = PRONOUNS[c.victim_pronoun] ?? PRONOUNS.he;
  return text
    .replaceAll("{victim.name}", c.victim_name)
    .replaceAll("{victim.short}", c.victim_short)
    .replaceAll("{victim.he}", p.he)
    .replaceAll("{victim.his}", p.his)
    .replaceAll("{victim.him}", p.him)
    .replaceAll("{venue.name}", c.venue_name)
    .replaceAll("{area.name}", c.area_name);
}

/** Deep-apply customisation to every string in the engine. */
export function resolveEngine(engine: Engine, c: Customisation): Engine {
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") return applyCustomisation(v, c);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object")
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(engine) as Engine;
}

/** Fill {role.character_name}, {role.first_name}, {role.<extra>} placeholders. */
export function fillRolePlaceholders(text: string, characters: CharacterContent[]): string {
  return text.replace(/\{(\w+)\.(\w+)\}/g, (m, roleId: string, field: string) => {
    const ch = characters.find((c) => c.role_id === roleId);
    if (!ch) return m;
    if (field === "character_name" || field === "full_name") return ch.character_name;
    if (field === "first_name") return ch.character_name.split(" ")[0];
    const extra = ch.extras.find((e) => e.key === field);
    return extra ? extra.value : m;
  });
}

export function hasUnfilledPlaceholder(text: string): boolean {
  return /\{\w+\.\w+\}/.test(text);
}

/** NZ$ cents for an order: one story, or every story for the same guests. Any guest count from 6 to 20, "Your own setting" included. */
export function priceForOrder(bundle: boolean): number {
  return bundle ? PRICING.bundleCents : PRICING.singleCents;
}
