import type { Casting, Customisation, Engine, GuestInput } from "./types";

/** Small seeded random so the same order always casts the same way. */
function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const ROMANCE_PAIR: Record<string, [string, string]> = {
  "death-at-pukeko-bay": ["ex", "neighbour"],
  "till-death-at-the-vineyard": ["spouse", "rival"],
};
const ADULT_ONLY_ROLES = new Set(["spouse", "ex", "neighbour", "fiance"]);
const YOUNGER_ROLES = new Set(["child", "heir", "newcomer"]);

export class CastingError extends Error {}

/**
 * Assigns every guest a role.
 * Rules: all core roles filled; the killer is the host's pick or a random eligible
 * guest (never protected, avoid small-role guests); real couples aren't split into
 * a secret romance unless allowed; teens never get adult-relationship roles.
 */
export function castRoles(
  engine: Engine,
  guests: GuestInput[],
  c: Customisation,
  seed: string,
): Casting {
  const n = guests.length;
  if (n < engine.players.min || n > engine.players.max)
    throw new CastingError(`This story needs ${engine.players.min} to ${engine.players.max} guests.`);

  const rand = rng(seed);
  const assignments: Record<string, string> = {};
  const free = new Set(guests.map((g) => g.id));
  const byId = new Map(guests.map((g) => [g.id, g]));

  // 1. Killer
  let killerGuest: GuestInput | undefined;
  if (c.killer_guest_id !== "random") {
    killerGuest = byId.get(c.killer_guest_id);
    if (!killerGuest) throw new CastingError("The chosen killer isn't on the guest list.");
  } else {
    const eligible = guests.filter((g) => !g.protected_from_killer && g.age_band !== "teen");
    const preferred = eligible.filter((g) => !g.prefers_small_role);
    const pool = preferred.length ? preferred : eligible;
    if (!pool.length) throw new CastingError("At least one guest must be allowed to be the killer.");
    killerGuest = shuffle(pool, rand)[0];
  }
  assignments[killerGuest.id] = engine.killer_role;
  free.delete(killerGuest.id);

  // 2. Other core roles, small-role guests last
  const coreLeft = engine.core_roles.filter((r) => r.id !== engine.killer_role).map((r) => r.id);
  const ordered = shuffle([...free].map((id) => byId.get(id)!), rand).sort(
    (a, b) => Number(a.prefers_small_role) - Number(b.prefers_small_role),
  );
  const pair = ROMANCE_PAIR[engine.id];

  const ok = (g: GuestInput, role: string, current: Record<string, string>): boolean => {
    if (g.age_band === "teen" && ADULT_ONLY_ROLES.has(role)) return false;
    if (g.age_band === "older" && YOUNGER_ROLES.has(role) && role === "child") return false;
    if (pair && pair.includes(role) && !c.allow_couple_romance) {
      const other = pair[0] === role ? pair[1] : pair[0];
      const otherGuest = Object.entries(current).find(([, r]) => r === other)?.[0];
      // A guest with a real partner at the party only joins the secret romance with that partner.
      if (g.partner_guest_id && otherGuest && otherGuest !== g.partner_guest_id) return false;
      if (otherGuest) {
        const og = byId.get(otherGuest)!;
        if (og.partner_guest_id && og.partner_guest_id !== g.id) return false;
      }
    }
    return true;
  };

  // Backtracking over the (small) core role set
  const solve = (roles: string[], pool: GuestInput[], cur: Record<string, string>): Record<string, string> | null => {
    if (!roles.length) return cur;
    const [role, ...rest] = roles;
    for (const g of pool) {
      if (!ok(g, role, cur)) continue;
      const res = solve(rest, pool.filter((x) => x.id !== g.id), { ...cur, [g.id]: role });
      if (res) return res;
    }
    return null;
  };
  const coreResult = solve(coreLeft, ordered, assignments);
  if (!coreResult) throw new CastingError("Couldn't fit the guests to the roles. Try allowing couples in the secret romance.");
  Object.assign(assignments, coreResult);
  for (const id of Object.keys(coreResult)) free.delete(id);

  // 3. Optional roles for everyone else
  const optional = shuffle(engine.optional_roles, rand);
  let i = 0;
  for (const id of free) assignments[id] = optional[i++].id;

  return { assignments };
}
