import { test } from "node:test";
import assert from "node:assert/strict";
import { ENGINES, defaultCustomisation, resolveEngine, priceForOrder, applyCustomisation, hasUnfilledPlaceholder } from "../src/lib/engines";
import { castRoles, CastingError } from "../src/lib/casting";
import { checkEngine } from "../src/lib/engine-check";
import { mockShared, mockCharacter } from "../src/lib/writer";
import { deterministicChecks } from "../src/lib/pipeline";
import { applyKitPersonalisation } from "../src/lib/kit-personalise";
import { bundleCustomisation } from "../src/lib/bundle";
import { PRICING } from "../src/lib/site";
import type { Engine, GuestInput, Kit, Order } from "../src/lib/types";

const ADULT_ONLY = new Set(["spouse", "ex", "neighbour", "fiance"]);

function guests(n: number, over: (i: number) => Partial<GuestInput> = () => ({})): GuestInput[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `g${i + 1}`,
    name: `Guest ${i + 1}`,
    pronouns: i % 2 ? "he/him" : "she/her",
    age_band: "adult" as const,
    job: "job",
    hobby: "hobby",
    habit: "habit",
    in_joke: "joke",
    protected_from_killer: false,
    prefers_small_role: false,
    ...over(i),
  }));
}

function coreIds(e: Engine) {
  return e.core_roles.map((r) => r.id);
}

for (const e of ENGINES) {
  test(`${e.id}: story logic passes the engine checker`, () => {
    assert.deepEqual(checkEngine(e), []);
  });

  test(`${e.id}: every guest count casts with all core roles and one killer`, () => {
    const c = defaultCustomisation(e);
    for (let n = e.players.min; n <= e.players.max; n++) {
      for (const seed of ["a", "b", "c", "d"]) {
        const { assignments } = castRoles(e, guests(n), c, `${seed}-${n}`);
        const roles = Object.values(assignments);
        assert.equal(Object.keys(assignments).length, n, "everyone gets a role");
        assert.equal(new Set(roles).size, n, "no role is used twice");
        for (const r of coreIds(e)) assert.ok(roles.includes(r), `core role ${r} is filled (n=${n})`);
        assert.equal(roles.filter((r) => r === e.killer_role).length, 1);
      }
    }
  });

  test(`${e.id}: protected guests and teens are never the killer`, () => {
    const c = defaultCustomisation(e);
    for (const seed of ["1", "2", "3", "4", "5", "6", "7", "8"]) {
      const gs = guests(8, (i) => ({ protected_from_killer: i < 3, age_band: i === 3 || i === 4 ? "teen" : "adult" }));
      const { assignments } = castRoles(e, gs, c, seed);
      const killer = Object.entries(assignments).find(([, r]) => r === e.killer_role)![0];
      assert.ok(!["g1", "g2", "g3", "g4", "g5"].includes(killer), `killer was ${killer}`);
    }
  });

  test(`${e.id}: teens never get adult-relationship roles`, () => {
    const c = defaultCustomisation(e);
    for (const seed of ["x", "y", "z"]) {
      const gs = guests(10, (i) => ({ age_band: i < 3 ? "teen" : "adult" }));
      const { assignments } = castRoles(e, gs, c, seed);
      // Only the core relationship roles are adult-only (an optional "nosy neighbour" is fine for a teen).
      const adultCore = new Set(coreIds(e).filter((r) => ADULT_ONLY.has(r)));
      for (const id of ["g1", "g2", "g3"]) assert.ok(!adultCore.has(assignments[id]), `${id} got ${assignments[id]}`);
    }
  });

  test(`${e.id}: the host's chosen killer gets the killer role`, () => {
    const c = { ...defaultCustomisation(e), killer_guest_id: "g5" };
    const { assignments } = castRoles(e, guests(9), c, "pick");
    assert.equal(assignments.g5, e.killer_role);
  });

  test(`${e.id}: wrong guest counts and impossible lists are refused`, () => {
    const c = defaultCustomisation(e);
    assert.throws(() => castRoles(e, guests(e.players.min - 1), c, "s"), CastingError);
    assert.throws(() => castRoles(e, guests(e.players.max + 1), c, "s"), CastingError);
    assert.throws(() => castRoles(e, guests(7, () => ({ protected_from_killer: true })), c, "s"), CastingError);
    assert.throws(() => castRoles(e, guests(7), { ...c, killer_guest_id: "nobody" }, "s"), CastingError);
  });

  test(`${e.id}: casting is repeatable for the same order`, () => {
    const c = defaultCustomisation(e);
    assert.deepEqual(castRoles(e, guests(11), c, "same"), castRoles(e, guests(11), c, "same"));
  });

  test(`${e.id}: customised text has no leftover venue or victim placeholders`, () => {
    const c = { ...defaultCustomisation(e), venue_name: "The Smiths' Place", area_name: "Raglan", victim_name: "Aunty Bev Smith", victim_short: "Bev", victim_pronoun: "she" as const };
    const r = resolveEngine(e, c);
    const text = JSON.stringify(r);
    assert.ok(!/\{(venue|area|victim)\./.test(text), "venue/area/victim placeholders all filled");
    assert.ok(text.includes("Bev"));
    assert.ok(!hasUnfilledPlaceholder(applyCustomisation(e.title_template, c)));
  });

  test(`${e.id}: mock kit passes the deterministic checks`, () => {
    const c = defaultCustomisation(e);
    const gs = guests(10);
    const r = resolveEngine(e, c);
    const { assignments } = castRoles(r, gs, c, "mock");
    const { names, shared } = mockShared(r, gs);
    const chars = gs.map((g) => mockCharacter(r, g, assignments[g.id], names.find((n) => n.guest_id === g.id)!.character_name));
    assert.deepEqual(deterministicChecks(r, gs, shared, chars, assignments), []);
  });
}

test("couples stay out of the secret romance unless allowed", () => {
  const e = ENGINES.find((x) => x.id === "death-at-pukeko-bay")!;
  const c = { ...defaultCustomisation(e), allow_couple_romance: false };
  for (const seed of ["p", "q", "r", "s", "t"]) {
    // g1+g2 and g3+g4 are real couples, everyone else is single
    const gs = guests(8, (i) => (i < 4 ? { partner_guest_id: `g${i % 2 ? i : i + 2}` } : {}));
    const { assignments } = castRoles(e, gs, c, seed);
    const ex = Object.keys(assignments).find((k) => assignments[k] === "ex")!;
    const nb = Object.keys(assignments).find((k) => assignments[k] === "neighbour")!;
    const partnerOf = (id: string) => gs.find((g) => g.id === id)!.partner_guest_id;
    for (const [a, b] of [[ex, nb], [nb, ex]]) if (partnerOf(a)) assert.equal(partnerOf(a), b, `${a} romanced someone other than their partner`);
  }
});

test("prices: one flat price per story, and the all-stories bundle costs less than buying them separately", () => {
  assert.equal(priceForOrder(false), PRICING.singleCents);
  assert.equal(priceForOrder(true), PRICING.bundleCents);
  assert.ok(PRICING.bundleCents < PRICING.singleCents * ENGINES.length);
  assert.equal(PRICING.storyCount, ENGINES.length);
  if (PRICING.onSale) {
    assert.equal(PRICING.singleCents, 999);
    assert.equal(PRICING.bundleCents, 2000);
    assert.equal(PRICING.singleLabel, "NZ$9.99");
    assert.equal(PRICING.bundleLabel, "NZ$20");
    assert.equal(PRICING.separateTotalLabel, "NZ$39.96");
  }
});

test("bundle: every other story gets its own setting and the party's shared details", () => {
  const main = ENGINES[0];
  const c = { ...defaultCustomisation(main), host_name: "Sue", party_date: "2026-12-24", killer_guest_id: "g3", custom_setting: "The office Christmas do at the bowls club" };
  for (const other of ENGINES.slice(1)) {
    const sc = bundleCustomisation(other, c);
    const own = defaultCustomisation(other);
    assert.equal(sc.venue_name, own.venue_name);
    assert.equal(sc.victim_name, own.victim_name);
    assert.equal(sc.host_name, "Sue");
    assert.equal(sc.party_date, "2026-12-24");
    assert.equal(sc.killer_guest_id, "random", "a different surprise killer in each story");
    assert.equal(sc.custom_setting, "");
    for (let n = other.players.min; n <= other.players.max; n++) {
      const gs = guests(n);
      castRoles(resolveEngine(other, sc), gs, sc, `bundle-${other.id}-${n}`);
    }
  }
});

test("personalisation: custom character names and descriptions apply before and after purchase", () => {
  const base = ENGINES.find((x) => x.id === "death-at-pukeko-bay")!;
  const c = defaultCustomisation(base);
  const e = resolveEngine(base, c);
  const gs = guests(6, (i) =>
    i === 0
      ? { name: "Aunty Sue", character_name: "Aunty Sue Brightwater", character_notes: "Fiercely proud of her prize roses." }
      : {},
  );
  const casting = castRoles(e, gs, c, "personalise-test");
  const { names, shared } = mockShared(e, gs);
  assert.equal(names[0].character_name, "Aunty Sue Brightwater");

  const chars = gs.map((g) => mockCharacter(e, g, casting.assignments[g.id], names.find((n) => n.guest_id === g.id)!.character_name));
  assert.ok(chars[0].intro.includes("Fiercely proud of her prize roses."));

  const order: Order = {
    id: "ord-1",
    created_at: "2026-12-14T00:00:00Z",
    updated_at: "2026-12-14T00:00:00Z",
    status: "delivered",
    email: "host@example.nz",
    story_id: base.id,
    customisation: c,
    guests: gs,
    amount_cents: 1999,
    currency: "nzd",
    attempts: 1,
  };
  const kit: Kit = { order_id: order.id, engine_id: base.id, casting, shared, characters: chars };

  const edited = applyKitPersonalisation(order, kit, {
    party: { dress_code: "Gumboots and black tie", host_name: "Aroha" },
    shared: { title_line: "A very Kiwi mystery evening." },
    characters: chars.map((ch, idx) => ({
      guest_id: ch.guest_id,
      guest_name: idx === 0 ? "Susan" : gs[idx].name,
      character_name: idx === 0 ? "Dame Sue of Pūkeko Bay" : ch.character_name,
      tagline: idx === 0 ? "Queen of the secateurs." : ch.tagline,
      intro: idx === 0 ? "Updated bespoke character description for Dame Sue." : ch.intro,
      relationship_to_victim: ch.relationship_to_victim,
      costume_tip: ch.costume_tip,
      in_joke_moment: ch.in_joke_moment,
      invitation_teaser: ch.invitation_teaser,
    })),
  });

  assert.equal(edited.order.guests[0].name, "Susan");
  assert.equal(edited.order.customisation.dress_code, "Gumboots and black tie");
  assert.equal(edited.order.customisation.host_name, "Aroha");
  assert.equal(edited.kit.characters[0].character_name, "Dame Sue of Pūkeko Bay");
  assert.equal(edited.kit.characters[0].intro, "Updated bespoke character description for Dame Sue.");
  assert.equal(edited.kit.characters[0].role_id, chars[0].role_id);
  assert.ok(edited.kit.shared.newspaper.lead_story.includes("Dame Sue of Pūkeko Bay"));
  assert.deepEqual(deterministicChecks(e, edited.order.guests, edited.kit.shared, edited.kit.characters, casting.assignments), []);

  // Duplicate character names must be refused
  assert.throws(() =>
    applyKitPersonalisation(order, kit, {
      characters: chars.map((ch) => ({
        guest_id: ch.guest_id,
        guest_name: gs.find((g) => g.id === ch.guest_id)!.name,
        character_name: "Same Name",
        tagline: ch.tagline,
        intro: ch.intro,
        relationship_to_victim: ch.relationship_to_victim,
        costume_tip: ch.costume_tip,
        in_joke_moment: ch.in_joke_moment,
        invitation_teaser: ch.invitation_teaser,
      })),
    }),
  );
});
