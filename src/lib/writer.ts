import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { LostLock } from "./generation";
import type {
  CharacterContent,
  Casting,
  Customisation,
  Engine,
  GuestInput,
  ReviewResult,
  SharedContent,
} from "./types";
import { mockReskin, rewritableTexts, type Reskin } from "./custom-setting";

export const MODEL = "claude-opus-5-5";
/** Faster model for short, structured jobs (naming, quality review). */
export const FAST_MODEL = "claude-sonnet-5-5";

/**
 * Per-call limits. A 5 minute timeout with several retries used to outlive the
 * 300s Hobby function, so a slow call was killed mid-flight and never saved.
 * One retry is enough; the next run continues from the booklets already stored.
 */
export const WRITER_LIMITS = {
  nameTimeoutMs: 30_000,
  nameRetries: 1,
  writeTimeoutMs: 75_000,
  writeRetries: 1,
  reviewTimeoutMs: 40_000,
  reviewRetries: 0,
  reskinTimeoutMs: 90_000,
  reskinRetries: 1,
} as const;

// ---------- Schemas (mirror types.ts) ----------

const NamesSchema = z.object({
  names: z.array(z.object({ guest_id: z.string(), character_name: z.string() })),
  extras: z.array(z.object({ guest_id: z.string(), key: z.string(), value: z.string() })),
});

const SharedSchema = z.object({
  shared: z.object({
    title_line: z.string(),
    opening_scene: z.string(),
    round_scenes: z.array(z.object({ round: z.number(), scene: z.string() })),
    vote_intros: z.array(z.object({ after_round: z.number(), intro: z.string() })),
    newspaper: z.object({
      masthead: z.string(),
      headline: z.string(),
      lead_story: z.string(),
      gossip_items: z.array(z.string()),
      weather: z.string(),
    }),
    killer_confession: z.string(),
    detective_intro: z.string(),
    closing_scene: z.string(),
  }),
});

const CharacterSchema = z.object({
  tagline: z.string(),
  intro: z.string(),
  relationship_to_victim: z.string(),
  costume_tip: z.string(),
  rounds: z.array(
    z.object({ round: z.number(), reveal: z.array(z.string()), hide: z.array(z.string()), ask: z.array(z.string()) }),
  ),
  in_joke_moment: z.string(),
  invitation_teaser: z.string(),
  extras: z.array(z.object({ key: z.string(), value: z.string() })),
});

const ReviewSchema = z.object({
  pass: z.boolean(),
  problems: z.array(
    z.object({
      where: z.string(),
      rule: z.number(),
      severity: z.enum(["blocking", "minor"]),
      problem: z.string(),
    }),
  ),
});

const ReskinSchema = z.object({
  title: z.string(),
  tagline: z.string(),
  dress_code: z.string(),
  locations: z.array(z.object({ from: z.string(), to: z.string() })),
  texts: z.array(z.object({ path: z.string(), text: z.string() })),
});

// ---------- Prompts ----------

const SYSTEM = `You write personalised murder mystery party kits for a New Zealand business.
Each kit is built on a fixed "story engine": a plot whose facts, times, clues and killer are already decided and proven solvable.
Your job is to bring it to life for one specific group of real people, using the details their host gave about each guest.

How to write:
- Warm, funny and affectionate. Guests should laugh at their own character, never feel mocked.
- Write in New Zealand English (colour, organise, jandals, bach). Keep sentences short and easy to read aloud at a party.
- Characters are heightened, playful versions of the real guests: weave in their job, hobby, habit and in-joke.
- If a guest's pronouns are given, use them exactly. If not, go by how their name is usually used, and where it is unclear, write around pronouns (use their name, or "you" in their own booklet).

Rules you must never break:
- Never change any fixed fact, time, location, or who the killer is.
- Never add a new clue, alibi, motive, or suspicious behaviour that isn't in the engine. Flavour only.
- Nothing about anyone's weight, looks, health, real money troubles, religion, politics, or relationships the host didn't mention. If an in-joke seems hurtful, soften it or leave it out.
- No gore. No real poisons or drugs named. No sexual content.
- Only the killer's own booklet may say they are the killer. Everyone else's booklet must keep the secret.`;

function guestLine(g: GuestInput, role: string) {
  return {
    guest_id: g.id,
    real_name: g.name,
    preferred_character_name: g.character_name?.trim() || null,
    character_description_notes: g.character_notes?.trim() || null,
    pronouns: g.pronouns?.trim() || undefined,
    age_band: g.age_band,
    job: g.job,
    hobby: g.hobby,
    habit: g.habit,
    in_joke: g.in_joke,
    role,
  };
}

function engineBrief(e: Engine) {
  return {
    title: e.title_template,
    setting: e.setting,
    victim: e.victim,
    host_intro: e.host_intro,
    timeline: e.timeline,
    core_roles: e.core_roles.map((r) => ({
      id: r.id,
      title: r.title,
      summary: r.summary,
      fixed_facts: r.fixed_facts,
      secret: r.secret,
      reveals: r.reveals,
      slot_rules: r.slot_rules,
      killer_guidance: r.killer_guidance,
    })),
    optional_roles: e.optional_roles,
    evidence_titles: e.evidence.map((x) => ({ id: x.id, round: x.round, title: x.title })),
    votes: e.votes.map((v) => ({ after_round: v.after_round, question: v.question, options: v.options.map((o) => o.label) })),
    solution: e.solution,
    content_rules: e.content_rules,
  };
}

function customBrief(c: Customisation) {
  return {
    tone: c.tone,
    dress_code: c.dress_code,
    family_pet: c.pet || null,
    dinner_menu: c.dinner_menu || null,
    host_plays_detective: c.host_plays_detective,
    extra_family_details: c.extra_family_details || null,
  };
}

const TONE: Record<Customisation["tone"], string> = {
  cosy: "Cosy and silly: lots of jokes, gentle drama.",
  classic: "Classic whodunnit: witty and a little dramatic.",
  spooky: "Spooky atmosphere: candlelight, creaking boards, storms. Still not gory.",
};

// ---------- Client ----------

let client: Anthropic | null = null;
function anthropic() {
  if (!client) client = new Anthropic({ maxRetries: WRITER_LIMITS.writeRetries, timeout: WRITER_LIMITS.writeTimeoutMs });
  return client;
}

type AskOptions = {
  model?: string;
  effort?: "low" | "medium" | "high";
  system?: string;
  timeout?: number;
  maxRetries?: number;
  signal?: AbortSignal;
};

async function ask<T extends z.ZodType>(schema: T, user: string, maxTokens = 16000, opts: AskOptions = {}): Promise<z.infer<T>> {
  if (opts.signal?.aborted) throw new LostLock();
  let res;
  try {
    res = await anthropic().beta.messages.parse(
      {
        model: opts.model ?? MODEL,
        max_tokens: maxTokens,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: opts.effort ?? "medium", format: betaZodOutputFormat(schema) },
        system: [{ type: "text", text: opts.system ?? SYSTEM, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: user }],
      },
      {
        timeout: opts.timeout ?? WRITER_LIMITS.writeTimeoutMs,
        maxRetries: opts.maxRetries ?? WRITER_LIMITS.writeRetries,
        signal: opts.signal,
      },
    );
  } catch (err) {
    if (opts.signal?.aborted) throw new LostLock();
    throw err;
  }
  if (res.stop_reason === "refusal") throw new Error("The AI declined to write this part of the kit.");
  if (res.stop_reason === "max_tokens") throw new Error("The AI ran out of room writing this part of the kit.");
  if (!res.parsed_output) throw new Error("The AI's answer couldn't be read.");
  return res.parsed_output as z.infer<T>;
}

export function writerMode(): "claude" | "mock" {
  if (process.env.WRITER === "mock") return "mock";
  return process.env.ANTHROPIC_API_KEY ? "claude" : "mock";
}

// ---------- Public API ----------

export type CharacterNames = { guest_id: string; character_name: string; extras?: { key: string; value: string }[] }[];
export type WriteOpts = { signal?: AbortSignal };

/** Picks every guest's character name first, so the shared scenes and each booklet can be written in parallel with the same names. */
export async function writeNames(e: Engine, c: Customisation, guests: GuestInput[], casting: Casting, opts: WriteOpts = {}): Promise<CharacterNames> {
  if (opts.signal?.aborted) throw new LostLock();
  if (writerMode() === "mock") return mockShared(e, guests).names;
  const roleOf = (g: GuestInput) => casting.assignments[g.id];
  const slotsFor = (g: GuestInput) =>
    e.core_roles.find((r) => r.id === roleOf(g))?.slot_rules ?? {};
  const slots = guests.flatMap((g) => Object.entries(slotsFor(g)).map(([key, rule]) => ({ guest_id: g.id, key, rule })));
  const out = await ask(
    NamesSchema,
    `Choose a character name for each guest in this kit.

<engine>${JSON.stringify({ title: e.title, setting: e.setting })}</engine>
<customisation>${JSON.stringify(customBrief(c))}</customisation>
<tone>${TONE[c.tone]}</tone>
<guests>${JSON.stringify(guests.map((g) => guestLine(g, roleOf(g))))}</guests>

For every guest, return exactly one name. If a guest has a preferred_character_name, use it verbatim. Otherwise keep the guest's real first name and add an invented surname that suits them and their role (a short nickname in quotes is fine). Every name must be different.
${slots.length ? `\nAlso fill in these story details, one value each, following the rule (they will be used everywhere in the kit, so keep them short and specific):\n${JSON.stringify(slots)}` : "Return an empty extras list."}`,
    2000,
    { model: FAST_MODEL, effort: "low", timeout: WRITER_LIMITS.nameTimeoutMs, maxRetries: WRITER_LIMITS.nameRetries, signal: opts.signal },
  );
  // Keep a preferred name verbatim and fall back to the real name if one is missing.
  return guests.map((g) => ({
    guest_id: g.id,
    character_name: g.character_name?.trim() || out.names.find((n) => n.guest_id === g.id)?.character_name?.trim() || g.name,
    extras: (out.extras ?? [])
      .filter((x) => x.guest_id === g.id && x.key in slotsFor(g) && x.value.trim())
      .map(({ key, value }) => ({ key, value: value.trim() })),
  }));
}

export async function writeShared(
  e: Engine,
  c: Customisation,
  guests: GuestInput[],
  casting: Casting,
  names: CharacterNames,
  feedback?: string,
  opts: WriteOpts = {},
): Promise<{ names: CharacterNames; shared: SharedContent }> {
  if (opts.signal?.aborted) throw new LostLock();
  if (writerMode() === "mock") return { ...mockShared(e, guests), names };
  const roleOf = (g: GuestInput) => casting.assignments[g.id];
  const nameOf = (g: GuestInput) => names.find((n) => n.guest_id === g.id)?.character_name ?? g.name;
  const res = await ask(
    SharedSchema,
    `Write the shared parts of this kit.

<engine>${JSON.stringify(engineBrief(e))}</engine>
<customisation>${JSON.stringify(customBrief(c))}</customisation>
<tone>${TONE[c.tone]}</tone>
<guests>${JSON.stringify(guests.map((g) => ({ ...guestLine(g, roleOf(g)), character_name: nameOf(g), fixed_details: names.find((n) => n.guest_id === g.id)?.extras?.length ? names.find((n) => n.guest_id === g.id)?.extras : undefined })))}</guests>

Some guests have fixed_details (such as an alias or a company name). Use those values exactly whenever they come up.
Every guest already has a character_name. Whenever you mention a guest, use their character_name exactly as given (or just their first name). Never invent a different surname or nickname for a guest.

Produce:
- shared.title_line: one fun line under the title.
- shared.opening_scene: the host's read-aloud opening, 150 to 220 words, based on host_intro. Mention the pet and dinner menu if given.
- shared.round_scenes: one read-aloud scene of 80 to 140 words for each round (${[...new Set(e.evidence.map((x) => x.round))].join(", ")}), setting up what happens in that round without revealing the solution.
- shared.vote_intros: for each vote, 40 to 70 words the host reads before the group votes.
- shared.newspaper: a local newspaper front page about the death. Masthead named after the area. Lead story 120 to 180 words mentioning several guests by character name. 4 to 6 short gossip items using guests' in-jokes and hobbies (affectionate, no clues). A one-line weather report.
- shared.killer_confession: the killer's dramatic confession speech, 120 to 180 words, matching the solution.
- shared.detective_intro: ${c.host_plays_detective ? "the host's introduction as the investigating detective, 60 to 100 words" : "a short note that the host is the narrator, 30 to 60 words"}.
- shared.closing_scene: 60 to 100 words to wrap up after the reveal.
${feedback ? `\nA reviewer found these problems in the last draft. Fix them:\n${feedback}` : ""}`,
    16000,
    { timeout: WRITER_LIMITS.writeTimeoutMs, maxRetries: WRITER_LIMITS.writeRetries, signal: opts.signal },
  );
  return { names, shared: res.shared };
}

export async function writeCharacter(
  e: Engine,
  c: Customisation,
  guest: GuestInput,
  roleId: string,
  characterName: string,
  allNames: { guest_id: string; character_name: string; role: string }[],
  feedback?: string,
  fixedExtras: { key: string; value: string }[] = [],
  opts: WriteOpts = {},
): Promise<CharacterContent> {
  if (opts.signal?.aborted) throw new LostLock();
  const core = e.core_roles.find((r) => r.id === roleId);
  const optional = e.optional_roles.find((r) => r.id === roleId);
  if (writerMode() === "mock") return mockCharacter(e, guest, roleId, characterName);
  const rounds = [...new Set(e.evidence.map((x) => x.round))];
  const out = await ask(
    CharacterSchema,
    `Write the character booklet for one guest.

<engine>${JSON.stringify(engineBrief(e))}</engine>
<customisation>${JSON.stringify(customBrief(c))}</customisation>
<tone>${TONE[c.tone]}</tone>
<everyone>${JSON.stringify(allNames)}</everyone>
<this_guest>${JSON.stringify({ ...guestLine(guest, roleId), character_name: characterName })}</this_guest>
<role>${JSON.stringify(core ?? optional)}</role>

${fixedExtras.length ? `These story details are already fixed. Use them exactly, and return them unchanged in extras: ${JSON.stringify(fixedExtras)}\n` : ""}In the game this guest is ${JSON.stringify(characterName)}. Whenever the booklet names them (in lines they say, toasts, signs, business names and so on), use that character name, never their real name.

Produce, speaking to the guest as "you":
- tagline: one funny line under their character name.
- intro: 120 to 180 words: who they are, how they know ${e.victim.short}, built from their real job, hobby, habit and any character_description_notes the host supplied, plus the role's fixed facts.
- relationship_to_victim: one sentence.
- costume_tip: one sentence that fits the dress code "${c.dress_code}" and their character.
- rounds: one entry for each round (${rounds.join(", ")}). reveal: what they must share this round (from the role's reveals). hide: what they must keep secret this round. ask: two questions to ask other named characters. ${core ? "" : "For this extra role, reveal their witness statement in the round its evidence appears, and their harmless secret in the last round."}
- in_joke_moment: one line or small action using their in-joke, for them to perform.
- invitation_teaser: 30 to 50 words for their invitation, hinting at their character without spoilers.
- extras: values for any slot_rules on the role (key = slot name), otherwise an empty list.
${core?.is_killer ? "This guest IS the killer. Tell them clearly, explain what they did and why, and give them tips to stay hidden." : "This guest is NOT the killer and must not be told who is."}
${feedback ? `\nA reviewer found these problems in the last draft. Fix them:\n${feedback}` : ""}`,
    8000,
    { timeout: WRITER_LIMITS.writeTimeoutMs, maxRetries: WRITER_LIMITS.writeRetries, signal: opts.signal },
  );
  // Drop empty or stray rounds the model sometimes adds (e.g. a blank "round 0").
  const cleanRounds = out.rounds.filter(
    (r) => rounds.includes(r.round) && (r.reveal.length || r.hide.length || r.ask.length),
  );
  const extras = [...fixedExtras, ...out.extras.filter((x) => !fixedExtras.some((f) => f.key === x.key))];
  return { ...out, extras, rounds: cleanRounds, guest_id: guest.id, role_id: roleId, character_name: characterName };
}

export async function reviewKit(
  e: Engine,
  guests: GuestInput[],
  shared: SharedContent,
  characters: CharacterContent[],
  opts: WriteOpts = {},
): Promise<ReviewResult> {
  if (opts.signal?.aborted) throw new LostLock();
  if (writerMode() === "mock") return { pass: true, problems: [] };
  const res = await ask(
    ReviewSchema,
    `You are the quality checker for a finished kit. Read it against the engine and decide if it can be sent to the customer.

<engine>${JSON.stringify(engineBrief(e))}</engine>
<guests>${JSON.stringify(guests.map((g) => ({ id: g.id, real_name: g.name, character_name: characters.find((c) => c.guest_id === g.id)?.character_name, pronouns: g.pronouns?.trim() || undefined, in_joke: g.in_joke })))}</guests>
<shared>${JSON.stringify(shared)}</shared>
<characters>${JSON.stringify(characters)}</characters>

Fail the kit (pass = false) and list each problem if any of these are true:
1. A fixed fact, time, location or the killer has been changed or contradicted.
2. A new clue, alibi, motive or suspicious behaviour has been added that could point to a different killer, or make the solution unclear.
3. Any booklet other than the killer's reveals who the killer is.
4. Anything is mean, hurtful, sexual, gory, or about weight, looks, health, real money troubles, religion or politics.
5. A guest's pronouns were given and are used wrongly.
6. A guest is missing, or two guests share a character name.

Mark a problem "blocking" only if it clearly breaks one of the rules above and would confuse players or upset a guest. Anything else is "minor": style, wording, a teaser that hints at clues already in the engine, a guest's real name used once in a joke, borderline cases. Clues, alibis and suspicious behaviour that come from the engine itself are never problems. Do not list things that are fine.
Write each "problem" as one or two plain sentences stating only the problem and the fix. Don't think aloud, and don't include things you checked and found fine.
For each problem give the rule number it breaks. In "where", name the guest_id or the shared field.`,
    4000,
    { model: FAST_MODEL, timeout: WRITER_LIMITS.reviewTimeoutMs, maxRetries: WRITER_LIMITS.reviewRetries, signal: opts.signal },
  );
  // Only blocking problems hold the kit back; minor notes are ignored.
  const blocking = res.problems.filter((p) => p.severity === "blocking" && p.rule >= 1 && p.rule <= 6);
  return { pass: blocking.length === 0, problems: blocking.map(({ where, problem }) => ({ where, problem })) };
}

// ---------- Mock writer (for tests without an API key) ----------

export function mockShared(e: Engine, guests: GuestInput[]) {
  const surnames = ["Brightwater", "McSnoop", "Featherstone", "Pōhutukawa-Jones", "Quill", "Ashgrove", "Kettle", "Marlow", "Fennick", "Holloway", "Tussock", "Wainui", "Larkspur", "Crumble", "Moffat", "Tui"];
  const names = guests.map((g, i) => ({
    guest_id: g.id,
    character_name: g.character_name?.trim() || `${g.name.split(" ")[0]} ${surnames[i % surnames.length]}`,
  }));
  const rounds = [...new Set(e.evidence.map((x) => x.round))];
  return {
    names,
    shared: {
      title_line: "A night nobody will forget (especially the victim).",
      opening_scene: e.host_intro,
      round_scenes: rounds.map((r) => ({ round: r, scene: `Round ${r} begins. Everyone eyes each other suspiciously.` })),
      vote_intros: e.votes.map((v) => ({ after_round: v.after_round, intro: `Time to decide. ${v.question}` })),
      newspaper: {
        masthead: "The Local Gazette",
        headline: `Tragedy as ${e.victim.short} found dead`,
        lead_story: `Police are investigating after ${e.victim.name} was found dead. ${names.slice(0, 3).map((n) => n.character_name).join(", ")} were among the guests.`,
        gossip_items: names.slice(0, 4).map((n) => `${n.character_name} was spotted looking shifty near the snacks.`),
        weather: "Stormy, with a chance of accusations.",
      },
      killer_confession: `Yes, it was me. ${e.solution.motive}`,
      detective_intro: "I'm the detective, and nobody leaves until I say so.",
      closing_scene: "And so the truth came out. Pudding, anyone?",
    } satisfies SharedContent,
  };
}

export function mockCharacter(e: Engine, g: GuestInput, roleId: string, characterName: string): CharacterContent {
  const core = e.core_roles.find((r) => r.id === roleId);
  const optional = e.optional_roles.find((r) => r.id === roleId);
  const rounds = [...new Set(e.evidence.map((x) => x.round))];
  const extras = Object.keys(core?.slot_rules ?? {}).map((k) => ({ key: k, value: `${characterName.split(" ")[1] ?? "Mystery"} Holdings` }));
  const customNote = g.character_notes?.trim() ? ` ${g.character_notes.trim()}` : "";
  return {
    guest_id: g.id,
    role_id: roleId,
    character_name: characterName,
    tagline: `${g.job} by day, suspect by night.`,
    intro: `You are ${characterName}, ${core?.title ?? optional?.title}. ${core?.summary ?? ""} Everyone knows you for ${g.hobby} and the way you ${g.habit}.${customNote}`,
    relationship_to_victim: core?.summary ?? `An extra guest at the party.`,
    costume_tip: `Dress code: ${e.default_dress_code}.`,
    rounds: rounds.map((r) => ({
      round: r,
      reveal: core?.reveals[String(r)] ?? (r === 1 ? [optional!.witness] : []),
      hide: r < rounds.length ? [core?.secret ?? optional!.secret] : [],
      ask: ["Where were you when the lights went out?", "Who had the most to gain?"],
    })),
    in_joke_moment: g.in_joke ? `At some point, bring up "${g.in_joke}".` : "",
    invitation_teaser: `${characterName} has a secret. Come and find out what it is.`,
    extras,
  };
}

// ---------- Your own setting ----------

const RESKIN_SYSTEM = `You move tested murder mystery stories to a new setting for a New Zealand party kit business.
You are given a story whose plot, times, clues and killer are proven to have exactly one solution, and a host's description of where they want it set instead.
Rewrite the story's words so it happens in the host's setting, while the logic stays identical.

Keep exactly:
- Who did it, why (the motive can be re-themed but must be the same kind of reason), and every alibi.
- Every time (for example 8:31 pm stays 8:31 pm), every evidence id (1A, 2C...), every {placeholder} such as {old_mate.first_name}, written exactly as given.
- What each clue proves. If a clue was a phone record, deck camera or torch, it can become something that fits the new place, but it must prove the same thing about the same people at the same times.
- Each location stays a separate place. Map every old location to one new location that fits the setting; the scene of the crime must stay a place only the killer was in at the time of death.
- Each role keeps the same part in the plot. You may retitle roles to fit (The Neighbour could become The Rival Club Captain).

Write in New Zealand English. Warm, funny, short sentences that read aloud well. No gore, no real poisons or drugs, nothing sexual, and nothing that mocks a real culture, religion or group. If the host's setting asks for anything like that, keep the place and leave the rest out.`;

/** Rewrites a resolved story for the host's own setting. Returns the new words only. */
export async function writeReskin(e: Engine, c: Customisation, feedback?: string[], opts: WriteOpts = {}): Promise<Reskin> {
  if (opts.signal?.aborted) throw new LostLock();
  const setting = c.custom_setting?.trim() ?? "";
  if (writerMode() === "mock") return mockReskin(e, setting);
  const user = `Move this story to the host's own setting.

Host's setting: ${JSON.stringify(setting)}
Name of the place: ${JSON.stringify(c.venue_name)}
Town or area: ${JSON.stringify(c.area_name)}
Tone: ${TONE[c.tone]}
Host's dress code: ${c.dress_code ? JSON.stringify(c.dress_code) : "none given, suggest one that suits the setting (under 15 words)"}

The plot, for reference (times, alibis and who did it):
${JSON.stringify({ timeline: e.timeline, scene: e.scene, killer_role: e.killer_role, solution: e.solution, evidence: e.evidence.map((x) => ({ id: x.id, round: x.round, establishes: x.establishes })), roles: e.core_roles.map((r) => ({ id: r.id, location_at_time_of_death: r.location_at_time_of_death, alibi_evidence: r.alibi_evidence })) })}

Locations to rename (every one, each to a different place): ${JSON.stringify(e.setting.locations)}

Rewrite every one of these texts for the new setting. Return each path exactly once, unchanged, with its new text:
${JSON.stringify(rewritableTexts(e))}

Also give a new story title (like "Death at Pūkeko Bay": short, with the place in it), a one-line tagline, and the dress code (the host's, or your suggestion).${
    feedback?.length ? `\n\nYour last attempt had these problems. Fix all of them:\n- ${feedback.slice(0, 40).join("\n- ")}` : ""
  }`;
  return ask(ReskinSchema, user, 32000, {
    system: RESKIN_SYSTEM,
    effort: "medium",
    timeout: WRITER_LIMITS.reskinTimeoutMs,
    maxRetries: WRITER_LIMITS.reskinRetries,
    signal: opts.signal,
  });
}
