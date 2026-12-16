import { test } from "node:test";
import assert from "node:assert/strict";
import { ENGINES, defaultCustomisation, resolveEngine, priceForGuests } from "../src/lib/engines";
import { applyReskin, buildCustomEngine, mockReskin, ReskinError, reskinProblems, rewritableTexts, type Reskin } from "../src/lib/custom-setting";

/** A full rewrite that renames every location and rewords every text, keeping times and placeholders. */
function fullReskin(e: ReturnType<typeof resolveEngine>): Reskin {
  return {
    title: "Murder at the Surf Club",
    tagline: "A 60th. A meat raffle. A body in the board room.",
    dress_code: "Boardies and club polos",
    locations: e.setting.locations.map((l, i) => ({ from: l, to: `club room ${i + 1}` })),
    texts: rewritableTexts(e).map((t) => ({ path: t.path, text: `[surf club] ${t.text}` })),
  };
}

for (const base of ENGINES) {
  const e = resolveEngine(base, defaultCustomisation(base));

  test(`${base.id}: a full re-skin keeps the clue trail solvable`, () => {
    const out = buildCustomEngine(e, fullReskin(e));
    assert.equal(out.title, "Murder at the Surf Club");
    assert.equal(out.killer_role, e.killer_role);
    assert.ok(out.scene.startsWith("club room"));
    const killer = out.core_roles.find((r) => r.id === out.killer_role)!;
    assert.equal(killer.location_at_time_of_death, out.scene);
    assert.deepEqual(
      out.evidence.map((x) => [x.id, x.round, x.establishes]),
      e.evidence.map((x) => [x.id, x.round, x.establishes]),
    );
    assert.ok(out.evidence.every((x) => x.content.startsWith("[surf club]")));
    assert.ok(out.core_roles.every((r) => r.fixed_facts.every((f) => f.startsWith("[surf club]"))));
  });

  test(`${base.id}: the development stand-in re-skin is accepted`, () => {
    const out = buildCustomEngine(e, mockReskin(e, "Mum's 60th at the Raglan surf club"));
    assert.match(out.setting.place, /Raglan surf club/);
  });
}

test("a re-skin that changes a time is refused", () => {
  const e = resolveEngine(ENGINES[1], defaultCustomisation(ENGINES[1]));
  const r = fullReskin(e);
  const i = r.texts.findIndex((t) => /\d{1,2}:\d{2}/.test(t.text));
  r.texts[i] = { ...r.texts[i], text: r.texts[i].text.replace(/(\d{1,2}):(\d{2})/, "11:59") };
  assert.ok(reskinProblems(e, r).some((p) => p.includes("times")));
  assert.throws(() => buildCustomEngine(e, r), ReskinError);
});

test("a re-skin that drops a name placeholder or a text is refused", () => {
  const e = resolveEngine(ENGINES[1], defaultCustomisation(ENGINES[1]));
  const r = fullReskin(e);
  const i = r.texts.findIndex((t) => /\{\w+\.\w+\}/.test(t.text));
  r.texts[i] = { ...r.texts[i], text: "Someone did something." };
  r.texts.pop();
  const problems = reskinProblems(e, r);
  assert.ok(problems.some((p) => p.includes("placeholders")));
  assert.ok(problems.some((p) => p.includes("missing")));
});

test("two locations can't share a new name", () => {
  const e = resolveEngine(ENGINES[1], defaultCustomisation(ENGINES[1]));
  const r = fullReskin(e);
  r.locations = r.locations.map((l) => ({ ...l, to: "the bar" }));
  assert.ok(reskinProblems(e, r).some((p) => p.includes("same new name")));
});

test("a re-skin can't touch ids or clue links", () => {
  const e = resolveEngine(ENGINES[1], defaultCustomisation(ENGINES[1]));
  const r = fullReskin(e);
  r.texts.push({ path: "killer_role", text: "heir" }, { path: "evidence.0.id", text: "9Z" });
  const out = applyReskin(e, r);
  assert.equal(out.killer_role, e.killer_role);
  assert.equal(out.evidence[0].id, e.evidence[0].id);
});

test("your own setting adds NZ$10", () => {
  assert.equal(priceForGuests(8, true), 2999);
  assert.equal(priceForGuests(12, true), 3499);
  assert.equal(priceForGuests(8), 1999);
});
