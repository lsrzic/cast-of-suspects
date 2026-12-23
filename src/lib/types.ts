// Shared types for stories (engines), orders and generated kits.

export type Tone = "cosy" | "classic" | "spooky";

export interface EngineRole {
  id: string;
  title: string;
  summary: string;
  fixed_facts: string[];
  secret: string;
  has_access?: boolean;
  location_at_time_of_death: string;
  alibi_evidence: string[];
  is_killer?: boolean;
  slot_rules?: Record<string, string>;
  killer_guidance?: string;
  constraint_tags?: string[];
  reveals: Record<string, string[]>;
}

export interface OptionalRole {
  id: string;
  title: string;
  secret: string;
  witness: string;
  repeats_evidence: string;
}

export interface Evidence {
  id: string;
  round: number;
  title: string;
  content: string;
  establishes: string[];
}

export interface VoteOption {
  id: string;
  label: string;
  scene: string;
  bonus_evidence: { title: string; content: string };
}

export interface Vote {
  after_round: number;
  question: string;
  options: VoteOption[];
}

export interface Customisable {
  key: keyof Customisation;
  label: string;
  default: string;
  help?: string;
}

export interface Engine {
  id: string;
  version: number;
  title: string;
  title_template: string;
  tagline: string;
  blurb: string;
  players: { min: number; max: number };
  age_rating: string;
  duration_minutes: [number, number];
  tone: string;
  default_dress_code: string;
  scene: string;
  setting: { place: string; occasion: string; locations: string[] };
  victim: {
    name: string;
    short: string;
    age: number;
    played_by_guest: false;
    defaults: { name: string; short: string; pronoun: string };
    description: string;
    time_of_death: string;
    cause: string;
  };
  killer_role: string;
  timeline: { time: string; event: string }[];
  customisable: Customisable[];
  core_roles: EngineRole[];
  optional_roles: OptionalRole[];
  evidence: Evidence[];
  votes: Vote[];
  solution: {
    killer: string;
    motive: string;
    proof: string[];
    reasoning: string[];
  };
  assignment_rules: string[];
  content_rules: string[];
  host_intro: string;
}

export interface GuestInput {
  id: string; // stable id from the form
  name: string;
  character_name?: string; // optional custom character name chosen by host
  character_notes?: string; // optional custom character description / personality notes
  pronouns: string; // e.g. she/her
  age_band: "teen" | "adult" | "older";
  job: string;
  hobby: string;
  habit: string;
  in_joke: string;
  photo_key?: string; // storage key of uploaded photo
  protected_from_killer: boolean;
  prefers_small_role: boolean;
  partner_guest_id?: string; // real-life partner at the party
}

export interface Customisation {
  venue_name: string;
  area_name: string;
  victim_name: string;
  victim_short: string;
  victim_pronoun: "he" | "she" | "they";
  pet: string; // e.g. "Biscuit the labrador", or ""
  dinner_menu: string;
  dress_code: string;
  tone: Tone;
  killer_guest_id: string | "random";
  host_plays_detective: boolean;
  allow_couple_romance: boolean;
  party_date: string; // YYYY-MM-DD
  party_time: string;
  party_address: string;
  host_name: string;
  invite_message: string;
  extra_family_details: string; // free text, used for flavour only
  /** "Your own setting": the customer's description of where the story moves to. Empty keeps the story's own setting. */
  custom_setting?: string;
}

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "generating"
  | "needs_review"
  | "delivered"
  | "failed"
  | "refunded";

export interface Order {
  id: string;
  created_at: string;
  updated_at: string;
  status: OrderStatus;
  email: string;
  story_id: string;
  customisation: Customisation;
  guests: GuestInput[];
  amount_cents: number;
  currency: "nzd";
  stripe_session_id?: string;
  attempts: number;
  error?: string;
  kit_files?: KitFile[];
  reminder_sent?: boolean;
  review_request_sent?: boolean;
  personal_data_deleted?: boolean;
  progress?: KitProgress;
  email_sent?: boolean; // true once the kit email was actually sent
  /** Finished names, scenes and booklets, so a later attempt continues instead of starting over. */
  draft?: KitDraft;
  /** Set while a run owns this order. A stale heartbeat means the run was killed and can be taken over. */
  generation?: GenerationLock;
  custom_title?: string; // the story's new title when it was moved to the customer's own setting
  /** All-stories bundle: every order in the bundle, this one included, main order first. */
  bundle_order_ids?: string[];
  /** Set on the bundle's other stories: the order that was paid for. */
  bundle_parent_id?: string;
}

/** One run's claim on an order. */
export interface GenerationLock {
  token: string;
  heartbeat_at: string;
  /** How many runs have claimed this order, including resumes. */
  claims: number;
}

/** Pieces of a kit already written. A resume skips anything stored here. */
export interface KitDraft {
  names?: { guest_id: string; character_name: string; extras?: { key: string; value: string }[] }[];
  shared?: SharedContent;
  characters?: CharacterContent[];
}

/** Live progress while a kit is being written, shown on the kit page. */
export interface KitProgress {
  step: "casting" | "writing" | "checking" | "polishing" | "printing";
  started_at: string;
  /** When the bar last actually moved. Heartbeats do not update this. */
  reported_at?: string;
  // Filled in as names are chosen and booklets finish. Taglines are spoiler-free.
  cast?: { guest_id: string; guest_name: string; character_name: string; tagline?: string }[];
}

export interface KitFile {
  key: string; // storage key
  name: string; // download file name
  label: string;
}

export interface Casting {
  // guest id -> role id
  assignments: Record<string, string>;
}

// ---- What the AI writes ----

export interface CharacterContent {
  guest_id: string;
  role_id: string;
  character_name: string;
  tagline: string;
  intro: string;
  relationship_to_victim: string;
  costume_tip: string;
  rounds: { round: number; reveal: string[]; hide: string[]; ask: string[] }[];
  in_joke_moment: string;
  invitation_teaser: string;
  extras: { key: string; value: string }[];
}

export interface SharedContent {
  title_line: string;
  opening_scene: string;
  round_scenes: { round: number; scene: string }[];
  vote_intros: { after_round: number; intro: string }[];
  newspaper: {
    masthead: string;
    headline: string;
    lead_story: string;
    gossip_items: string[];
    weather: string;
  };
  killer_confession: string;
  detective_intro: string;
  closing_scene: string;
}

export interface CharacterNameList {
  names: { guest_id: string; character_name: string }[];
}

export interface Kit {
  order_id: string;
  engine_id: string;
  casting: Casting;
  shared: SharedContent;
  characters: CharacterContent[];
  // Set when the AI checker still had notes after the rewrite. The kit is
  // structurally sound, so it is delivered and a person is told to look.
  review_notes?: string;
}

export interface ReviewResult {
  pass: boolean;
  problems: { where: string; problem: string }[];
}
