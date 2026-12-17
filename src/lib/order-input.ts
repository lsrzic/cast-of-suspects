import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);

export const GuestSchema = z.object({
  id: z.string().regex(/^g\d{1,2}$/),
  name: text(40).min(1, "Every guest needs a name"),
  character_name: text(60).optional().default(""),
  character_notes: text(280).optional().default(""),
  pronouns: text(20).default(""), // optional; no longer asked on the order form
  age_band: z.enum(["teen", "adult", "older"]),
  job: text(80),
  hobby: text(80),
  habit: text(120),
  in_joke: text(160),
  protected_from_killer: z.boolean(),
  prefers_small_role: z.boolean(),
  partner_guest_id: z.string().regex(/^g\d{1,2}$/).optional().or(z.literal("").transform(() => undefined)),
});

export const OrderInputSchema = z.object({
  story_id: z.string(),
  email: z.email("Please enter a valid email"),
  guests: z.array(GuestSchema).min(6).max(20),
  customisation: z.object({
    venue_name: text(60).min(1),
    area_name: text(60).min(1),
    victim_name: text(60).min(1),
    victim_short: text(30).min(1),
    victim_pronoun: z.enum(["he", "she", "they"]),
    pet: text(80),
    dinner_menu: text(120),
    dress_code: text(140),
    tone: z.enum(["cosy", "classic", "spooky"]),
    killer_guest_id: z.string(),
    host_plays_detective: z.boolean(),
    allow_couple_romance: z.boolean(),
    party_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose the party date"),
    party_time: text(20),
    party_address: text(140),
    host_name: text(40),
    invite_message: text(200),
    extra_family_details: text(500),
    custom_setting: text(400).optional().default(""),
  }).refine((c) => c.dress_code || c.custom_setting, { message: "Please fill in the dress code", path: ["dress_code"] }),
  /** All-stories bundle: a kit for every story, written for the same guests. */
  bundle: z.boolean().optional().default(false),
  accepted_terms: z.literal(true, { error: "Please accept the terms" }),
});

export type OrderInput = z.infer<typeof OrderInputSchema>;
