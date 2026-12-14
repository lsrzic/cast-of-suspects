import { z } from "zod";
import type { CharacterContent, Kit, Order } from "./types";

const text = (max: number) => z.string().trim().max(max);

export const KitPersonalisationSchema = z.object({
  party: z
    .object({
      dress_code: text(140).min(1).optional(),
      party_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")).optional(),
      party_time: text(20).optional(),
      party_address: text(140).optional(),
      host_name: text(40).optional(),
      invite_message: text(200).optional(),
    })
    .optional(),
  shared: z
    .object({
      title_line: text(200).min(1).optional(),
      opening_scene: text(2500).min(1).optional(),
      newspaper: z
        .object({
          masthead: text(120).min(1).optional(),
          headline: text(200).min(1).optional(),
          lead_story: text(2500).min(1).optional(),
          weather: text(160).optional(),
          gossip_items: z.array(text(300).min(1)).max(8).optional(),
        })
        .optional(),
    })
    .optional(),
  characters: z
    .array(
      z.object({
        guest_id: z.string().regex(/^g\d{1,2}$/),
        guest_name: text(40).min(1, "Every guest needs a name"),
        character_name: text(60).min(1, "Every character needs a name"),
        tagline: text(200).min(1, "Every character needs a tagline"),
        intro: text(2200).min(1, "Every character needs a description"),
        relationship_to_victim: text(400).min(1),
        costume_tip: text(300).min(1),
        in_joke_moment: text(300),
        invitation_teaser: text(500).min(1),
      }),
    )
    .min(1),
});

export type KitPersonalisationInput = z.infer<typeof KitPersonalisationSchema>;

function replaceNames(text: string, renames: [string, string][]): string {
  let out = text;
  for (const [oldName, newName] of renames) {
    if (!oldName || oldName === newName) continue;
    out = out.replaceAll(oldName, newName);
  }
  return out;
}

/**
 * Applies post-purchase customer edits (guest names, character names, character descriptions,
 * taglines, costume tips, newspaper/opening text, and party details) without altering the
 * fixed clue trail, roles, or killer identity.
 */
export function applyKitPersonalisation(
  order: Order,
  kit: Kit,
  edits: KitPersonalisationInput,
): { order: Order; kit: Kit } {
  const editByGuest = new Map(edits.characters.map((c) => [c.guest_id, c]));

  // Track character renames so mentions in scenes/ask prompts stay consistent.
  const renames: [string, string][] = [];
  for (const ch of kit.characters) {
    const patch = editByGuest.get(ch.guest_id);
    if (patch && patch.character_name !== ch.character_name) {
      renames.push([ch.character_name, patch.character_name]);
    }
  }
  // Longest names first to prevent partial prefix collisions.
  renames.sort((a, b) => b[0].length - a[0].length);

  const nextCharacters: CharacterContent[] = kit.characters.map((ch) => {
    const patch = editByGuest.get(ch.guest_id);
    const updated: CharacterContent = patch
      ? {
          ...ch,
          character_name: patch.character_name,
          tagline: patch.tagline,
          intro: patch.intro === ch.intro ? replaceNames(patch.intro, renames) : patch.intro,
          relationship_to_victim:
            patch.relationship_to_victim === ch.relationship_to_victim
              ? replaceNames(patch.relationship_to_victim, renames)
              : patch.relationship_to_victim,
          costume_tip: patch.costume_tip,
          in_joke_moment:
            patch.in_joke_moment === ch.in_joke_moment
              ? replaceNames(patch.in_joke_moment, renames)
              : patch.in_joke_moment,
          invitation_teaser:
            patch.invitation_teaser === ch.invitation_teaser
              ? replaceNames(patch.invitation_teaser, renames)
              : patch.invitation_teaser,
        }
      : { ...ch };

    if (!renames.length) return updated;
    return {
      ...updated,
      rounds: updated.rounds.map((r) => ({
        ...r,
        ask: r.ask.map((q) => replaceNames(q, renames)),
      })),
    };
  });

  const uniqueNames = new Set(nextCharacters.map((c) => c.character_name.trim().toLowerCase()));
  if (uniqueNames.size !== nextCharacters.length) {
    throw new Error("Every character must have a unique character name.");
  }

  const nextGuests = order.guests.map((g) => {
    const patch = editByGuest.get(g.id);
    return patch ? { ...g, name: patch.guest_name, character_name: patch.character_name } : g;
  });

  const nextCustomisation = edits.party
    ? {
        ...order.customisation,
        ...(edits.party.dress_code !== undefined ? { dress_code: edits.party.dress_code } : {}),
        ...(edits.party.party_date !== undefined ? { party_date: edits.party.party_date } : {}),
        ...(edits.party.party_time !== undefined ? { party_time: edits.party.party_time } : {}),
        ...(edits.party.party_address !== undefined ? { party_address: edits.party.party_address } : {}),
        ...(edits.party.host_name !== undefined ? { host_name: edits.party.host_name } : {}),
        ...(edits.party.invite_message !== undefined ? { invite_message: edits.party.invite_message } : {}),
      }
    : order.customisation;

  const sp = edits.shared;
  const np = sp?.newspaper;
  const nextShared = {
    ...kit.shared,
    title_line: sp?.title_line ?? kit.shared.title_line,
    opening_scene: sp?.opening_scene ?? replaceNames(kit.shared.opening_scene, renames),
    round_scenes: kit.shared.round_scenes.map((rs) => ({ ...rs, scene: replaceNames(rs.scene, renames) })),
    vote_intros: kit.shared.vote_intros.map((vi) => ({ ...vi, intro: replaceNames(vi.intro, renames) })),
    killer_confession: replaceNames(kit.shared.killer_confession, renames),
    closing_scene: replaceNames(kit.shared.closing_scene, renames),
    newspaper: {
      ...kit.shared.newspaper,
      masthead: np?.masthead ?? kit.shared.newspaper.masthead,
      headline: np?.headline ?? replaceNames(kit.shared.newspaper.headline, renames),
      lead_story: np?.lead_story ?? replaceNames(kit.shared.newspaper.lead_story, renames),
      weather: np?.weather ?? kit.shared.newspaper.weather,
      gossip_items:
        np?.gossip_items ?? kit.shared.newspaper.gossip_items.map((item) => replaceNames(item, renames)),
    },
  };

  return {
    order: { ...order, guests: nextGuests, customisation: nextCustomisation },
    kit: { ...kit, shared: nextShared, characters: nextCharacters },
  };
}
