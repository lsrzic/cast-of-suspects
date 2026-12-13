// A simple stand-in for the AI writer, used only by the in-browser preview.
// It builds every guest's character from the story's fixed facts plus the
// details the buyer typed in. The real site has Claude write this in full.
import type { CharacterContent, Engine, GuestInput, SharedContent } from "../src/lib/types";
import { fillRolePlaceholders } from "../src/lib/engines";

const SURNAMES = ["Brightwater", "McSnoop", "Featherstone", "Kettle", "Quill", "Ashgrove", "Marlow", "Fennick", "Holloway", "Tussock", "Larkspur", "Crumble", "Moffat", "Wainui", "Pennywhistle", "Thorne"];
const ALIASES = ["Rex Valentine", "Coco Delacroix", "Sterling Vance", "Bunny Montague", "Duke Ellery", "Lola Fairweather"];

const lc = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const strip = (s: string) => s.trim().replace(/[.!]+$/, "");

export function to12h(t: string) {
  const m = t.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return t;
  const h = Number(m[1]);
  return `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? "am" : "pm"}`;
}

function roleOf(e: Engine, id: string) {
  return e.core_roles.find((r) => r.id === id) ?? e.optional_roles.find((r) => r.id === id);
}
export function roleTitle(e: Engine, id: string) {
  return (roleOf(e, id)?.title ?? id).replace(" (the killer)", "");
}

export function writeKit(e: Engine, guests: GuestInput[], assignments: Record<string, string>, venue = "") {
  // Character names first, so placeholders like {heir.first_name} can be filled.
  const characters: CharacterContent[] = guests.map((g, i) => {
    const first = g.name.trim().split(/\s+/)[0] || `Guest ${i + 1}`;
    const role = assignments[g.id];
    const core = e.core_roles.find((r) => r.id === role);
    const extras = Object.keys(core?.slot_rules ?? {}).map((key) => ({
      key,
      value:
        key === "alias"
          ? ALIASES[i % ALIASES.length]
          : key === "relationship"
            ? g.age_band === "teen" ? "grandchild" : g.pronouns.startsWith("he") ? "son" : g.pronouns.startsWith("she") ? "daughter" : "child"
            : `${SURNAMES[(i + 5) % SURNAMES.length]} & Co`,
    }));
    return {
      guest_id: g.id,
      role_id: role,
      character_name: `${first} ${SURNAMES[i % SURNAMES.length]}`,
      tagline: "",
      intro: "",
      relationship_to_victim: "",
      costume_tip: "",
      rounds: [],
      in_joke_moment: "",
      invitation_teaser: "",
      extras,
    };
  });
  const fill = (t: string) => fillRolePlaceholders(t, characters);
  const rounds = [...new Set(e.evidence.map((x) => x.round))].sort();
  const coreChars = characters.filter((c) => e.core_roles.some((r) => r.id === c.role_id));
  const tod = to12h(e.victim.time_of_death);

  for (const ch of characters) {
    const g = guests.find((x) => x.id === ch.guest_id)!;
    const core = e.core_roles.find((r) => r.id === ch.role_id);
    const opt = e.optional_roles.find((r) => r.id === ch.role_id);
    const title = roleTitle(e, ch.role_id);
    const others = coreChars.filter((c) => c.guest_id !== ch.guest_id);
    const pick = (k: number) => others[(guests.indexOf(g) + k) % Math.max(others.length, 1)];

    ch.tagline = `${cap(strip(g.job))}. ${cap(strip(g.hobby))}. Suspect.`;
    const about = [g.hobby && `Everyone here knows you for ${lc(strip(g.hobby))}.`, g.habit && `Your famous habit: ${lc(strip(g.habit))}.`].filter(Boolean).join(" ");
    if (core) {
      const facts = core.fixed_facts.map((f) => fill(f).replace(/^(Was|Is|Has|Says|Owns|Knows|Stayed|Got|Arrived|Took|Saw|Heard|Left|Went|Wants|Needs|Lent|Borrowed)\b/, (w) => `You ${w.toLowerCase().replace(/^was$/, "were").replace(/^is$/, "are").replace(/^has$/, "have").replace(/^says$/, "say").replace(/^owns$/, "own").replace(/^knows$/, "know").replace(/^wants$/, "want").replace(/^needs$/, "need")}`));
      ch.intro = `You are ${ch.character_name}, ${title.toLowerCase()}: ${lc(fill(core.summary))} By day you're a ${lc(strip(g.job))}. ${about} ${facts.join(" ")}`;
      ch.relationship_to_victim = fill(core.summary);
      ch.rounds = rounds.map((r) => ({
        round: r,
        reveal: (core.reveals[String(r)] ?? []).map(fill),
        hide: r < rounds[rounds.length - 1] ? [fill(core.secret)] : [],
        ask: [
          pick(1) && `${pick(1).character_name.split(" ")[0]}, where exactly were you at ${tod}?`,
          pick(2) && `${pick(2).character_name.split(" ")[0]}, what aren't you telling us?`,
        ].filter(Boolean) as string[],
      }));
    } else if (opt) {
      ch.intro = `You are ${ch.character_name}, ${title.toLowerCase()}. You're not a main suspect, but you saw something important. By day you're a ${lc(strip(g.job))}. ${about}`;
      ch.relationship_to_victim = `An old friend of the family who wouldn't miss this for anything.`;
      ch.rounds = rounds.map((r) => ({
        round: r,
        reveal: r === (rounds[1] ?? 1) ? [fill(opt.witness)] : [],
        hide: r < rounds[rounds.length - 1] ? [fill(opt.secret)] : [],
        ask: pick(1) ? [`${pick(1).character_name.split(" ")[0]}, where were you at ${tod}?`] : [],
      }));
    }
    ch.costume_tip = `${e.default_dress_code}. Add something that says ${lc(strip(g.hobby)) || "you"}.`;
    ch.in_joke_moment = g.in_joke ? `Some time after dinner, bring up "${strip(g.in_joke)}" and watch who goes quiet.` : "";
    ch.invitation_teaser = `${ch.character_name}, ${title.toLowerCase()}, has a secret. Come and find out what it is.`;
  }

  const killer = characters.find((c) => c.role_id === e.killer_role)!;
  const area = e.setting.place.match(/in ([^(,]+)/)?.[1]?.trim() ?? "Local";
  const shared: SharedContent = {
    title_line: e.tagline,
    opening_scene: e.host_intro,
    round_scenes: rounds.map((r) => ({ round: r, scene: `Round ${r}. Everyone, read your Round ${r} section, then mingle. Share what it says to share, and keep your secrets.` })),
    vote_intros: e.votes.map((v) => ({ after_round: v.after_round, intro: v.question })),
    newspaper: {
      masthead: `The ${area} Gazette`,
      headline: venue ? `Mystery at ${cap(venue)}: ${e.victim.short} Found Dead` : `${e.victim.short} Found Dead in Mystery Tragedy`,
      lead_story: `${e.victim.description} Police confirm ${e.victim.short} died at about ${tod}. Guests at the scene included ${coreChars.map((c) => c.character_name).join(", ")}. All are asked to stay put until the matter is resolved.`,
      gossip_items: characters.slice(0, 5).map((c) => {
        const g = guests.find((x) => x.id === c.guest_id)!;
        return g.habit ? `${c.character_name} (famous habit: ${lc(strip(g.habit))}) was spotted near the snacks shortly before the fuss. Again.` : `${c.character_name} was spotted near the snacks. Again.`;
      }),
      weather: "Fine, with a chance of accusations",
    },
    killer_confession: `Fine. It was me, ${killer.character_name}. ${fill(e.solution.motive)}`,
    detective_intro: "Nobody leaves until we know who did it.",
    closing_scene: "And so the truth came out. Pudding, anyone?",
  };
  return { characters, shared, fill };
}
