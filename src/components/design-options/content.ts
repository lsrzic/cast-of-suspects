import { ENGINES } from "@/lib/engines";
import { getStoryArt } from "@/lib/story-art";
import { PRICING } from "@/lib/site";

export { PRICING };

export interface OptionStory {
  id: string;
  title: string;
  tagline: string;
  eyebrow: string;
  dressHint: string;
  image: string;
  alt: string;
  guests: string;
  age: string;
}

export function getStories(): OptionStory[] {
  return ENGINES.map((e) => {
    const art = getStoryArt(e.id);
    return {
      id: e.id,
      title: e.title,
      tagline: e.tagline,
      eyebrow: art.eyebrow,
      dressHint: art.dressHint,
      image: art.image,
      alt: art.alt,
      guests: `${e.players.min}–${e.players.max} guests`,
      age: e.age_rating,
    };
  });
}

export const STEPS = [
  {
    n: "01",
    title: "Pick a Kiwi story",
    text: "A stormy bach, backyard Christmas cricket, a vineyard toast or a snowed-in alpine lodge. Every story has a tested clue trail that always works.",
  },
  {
    n: "02",
    title: "Tell us about your guests",
    text: "Names, photos, jobs, hobbies and the in-jokes only your whānau or mates get. You can even choose who the killer is.",
  },
  {
    n: "03",
    title: "Print and play tonight",
    text: "Your custom PDF kit is written for your guests and emailed within minutes, ready to print at home on A4.",
  },
];

export const KIT_PIECES = [
  { title: "Character booklets", detail: "One per guest with their photo, backstory, secrets and round-by-round cues." },
  { title: "Local newspaper", detail: "A front page of breaking news and gossip starring your real guests." },
  { title: "Evidence envelopes", detail: "Round-by-round clues plus two group votes that open different twists." },
  { title: "Invitations", detail: "Ready to print or send ahead with dress code, teaser and arrival details." },
  { title: "Host guide & solution", detail: "Read-aloud scenes, a simple running order and the sealed final reveal." },
  { title: "Name tags & accusation slips", detail: "Table-ready place cards and voting slips for the big finale." },
];

export const FEATURES = [
  { title: "Your guests are the suspects", text: "Every character is a playful version of a real guest, so the jokes land." },
  { title: "Their faces on everything", text: "Guest photos on invitations, name tags, booklets and the newspaper." },
  { title: "Vote on what happens next", text: "Twice a night the group votes where to search. It always stays solvable." },
  { title: "Properly Aotearoa", text: "Baches, pavlovas, vineyards and lodges, renameable to your own town." },
];

export const FAQ = [
  {
    q: "How much does it cost?",
    a: `${PRICING.standardLabel} for 6 to 10 guests, or ${PRICING.largeLabel} for 11 to 16. One payment per party, unlimited home printing.`,
  },
  { q: "How many people can play?", a: "6 to 16 guests plus a host who runs the night as detective or narrator." },
  { q: "How long does a game take?", a: "About 2 to 2.5 hours, fitting neatly around a roast dinner or backyard BBQ." },
  { q: "Is it gory or scary?", a: "No. The stories are warm, funny and cosy, rated 16+. Never gore." },
];

export const OPTIONS = [
  {
    slug: "1",
    name: "Case File",
    summary: "Film-noir dossier: a torch-lit hero you light with your cursor, an evidence board joined by red string, typed interrogation transcripts.",
    fonts: "Anton + Special Elite + IBM Plex Mono",
    swatches: ["#141414", "#e9dcb8", "#c1121f", "#f7f3ea"],
  },
  {
    slug: "2",
    name: "Front Page",
    summary: "A special-edition broadsheet: blackletter masthead, news ticker, halftone photos that develop on hover, classifieds and letters to the editor.",
    fonts: "UnifrakturCook + Playfair Display + Source Serif + Libre Franklin",
    swatches: ["#f3efe4", "#111111", "#a4161a", "#d8d1bf"],
  },
  {
    slug: "3",
    name: "Party Pop",
    summary: "Loud neo-brutalist party energy: kinetic type, floating stickers, a sideways card rail, ticket pricing and a group-chat FAQ.",
    fonts: "Archivo Black + Space Grotesk",
    swatches: ["#ffe14d", "#ff5d8f", "#2d4bff", "#111111"],
  },
  {
    slug: "4",
    name: "Quiet Luxe",
    summary: "High-end editorial calm: oversized serif type, photo chips inside sentences, a story index where images follow your cursor.",
    fonts: "Instrument Serif + Inter",
    swatches: ["#f6f3ee", "#121212", "#6b1e23", "#c9c2b6"],
  },
  {
    slug: "5",
    name: "Retro Paperback",
    summary: "1970s pulp paperbacks: a spinning sunburst, 3D books on a shelf, chapter headings, a contents page and sunset stripes.",
    fonts: "Shrikhand + Work Sans",
    swatches: ["#3b2416", "#d9622b", "#e8a33d", "#f6e7c8"],
  },
] as const;
