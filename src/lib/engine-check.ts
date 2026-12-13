import type { Engine } from "./types";

/**
 * Checks a story's logic so every kit is solvable:
 * - every innocent core suspect has an alibi at the time of death, from evidence
 *   that is always in the pack (never only in an optional role or a vote branch);
 * - the killer has no alibi, was at the scene and had access;
 * - exactly one suspect is left once the alibis are applied;
 * - optional roles only repeat evidence that exists;
 * - every guest count from min to max can be cast;
 * - placeholders only reference real roles.
 */
export function checkEngine(e: Engine): string[] {
  const errors: string[] = [];
  const ev = new Map(e.evidence.map((x) => [x.id, x]));
  const roleIds = new Set(e.core_roles.map((r) => r.id));
  const killer = e.core_roles.find((r) => r.id === e.killer_role);

  if (!killer) errors.push(`killer role ${e.killer_role} not found`);
  else {
    if (!killer.is_killer) errors.push("killer role not marked is_killer");
    if (killer.alibi_evidence.length) errors.push("killer has alibi evidence");
    if (killer.location_at_time_of_death !== e.scene) errors.push("killer not at the scene");
    if (!killer.has_access) errors.push("killer lacks access");
  }
  if (e.solution.killer !== e.killer_role) errors.push("solution names a different killer");

  for (const r of e.core_roles) {
    if (r.id === e.killer_role) continue;
    if (r.is_killer) errors.push(`${r.id} is also marked as killer`);
    if (r.location_at_time_of_death === e.scene) errors.push(`${r.id} is at the scene`);
    if (!r.alibi_evidence.length) errors.push(`${r.id} has no alibi evidence`);
    for (const a of r.alibi_evidence) {
      const x = ev.get(a);
      if (!x) errors.push(`${r.id}: alibi evidence ${a} missing`);
      else if (!x.establishes.includes(`alibi:${r.id}`))
        errors.push(`${a} doesn't establish an alibi for ${r.id}`);
    }
  }

  const unalibied = e.core_roles
    .filter((r) => !e.evidence.some((x) => x.establishes.includes(`alibi:${r.id}`)))
    .map((r) => r.id);
  if (unalibied.length !== 1 || unalibied[0] !== e.killer_role)
    errors.push(`suspects without an alibi: ${unalibied.join(", ") || "none"}`);

  if (!e.evidence.some((x) => x.establishes.some((s) => s === `motive:${e.killer_role}`)))
    errors.push("no evidence gives the killer's motive");

  for (const o of e.optional_roles)
    if (!ev.has(o.repeats_evidence)) errors.push(`optional ${o.id} repeats missing evidence ${o.repeats_evidence}`);
  for (const p of e.solution.proof) if (!ev.has(p)) errors.push(`proof ${p} missing`);

  const rounds = new Set(e.evidence.map((x) => x.round));
  for (const v of e.votes) {
    if (!rounds.has(v.after_round + 1)) errors.push(`vote after round ${v.after_round} has no following round`);
    if (v.options.length < 2) errors.push(`vote after round ${v.after_round} needs 2+ options`);
  }

  const nCore = e.core_roles.length;
  const nOpt = e.optional_roles.length;
  for (let n = e.players.min; n <= e.players.max; n++)
    if (n < nCore || n - nCore > nOpt) errors.push(`${n} guests can't be cast`);

  const texts: string[] = [
    ...e.evidence.flatMap((x) => [x.title, x.content]),
    ...e.votes.flatMap((v) => v.options.flatMap((o) => [o.bonus_evidence.title, o.bonus_evidence.content])),
  ];
  for (const t of texts)
    for (const m of t.matchAll(/\{(\w+)\.(\w+)\}/g)) {
      const [, ns] = m;
      if (!roleIds.has(ns) && !["victim", "venue", "area"].includes(ns))
        errors.push(`unknown placeholder ${m[0]}`);
    }

  return errors;
}
