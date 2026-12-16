/**
 * End-to-end test of the order pipeline without payment:
 *   npx tsx scripts/test-order.ts [story-id] [guest-count]
 * Uses the mock writer unless ANTHROPIC_API_KEY is set (and WRITER isn't "mock"),
 * and the local .data folder unless Supabase is configured.
 */
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { getEngine, defaultCustomisation, priceForGuests } from "../src/lib/engines";
import { getStore } from "../src/lib/store";
import { processOrder } from "../src/lib/pipeline";
import { writerMode } from "../src/lib/writer";
import type { GuestInput, Order } from "../src/lib/types";

const SAMPLE: Omit<GuestInput, "id" | "protected_from_killer" | "prefers_small_role">[] = [
  { name: "Sue", pronouns: "she/her", age_band: "older", job: "retired primary teacher", hobby: "growing prize roses", habit: "corrects everyone's grammar", in_joke: "the great pavlova collapse of 2019" },
  { name: "Mike", pronouns: "he/him", age_band: "older", job: "builder", hobby: "fishing off the wharf", habit: "says 'she'll be right' about everything", in_joke: "once reversed the boat trailer into the lake" },
  { name: "Aroha", pronouns: "she/her", age_band: "adult", job: "nurse", hobby: "netball", habit: "always early, by at least twenty minutes", in_joke: "her famous karaoke version of 'Slice of Heaven'" },
  { name: "Tom", pronouns: "he/him", age_band: "adult", job: "accountant", hobby: "craft beer", habit: "has a spreadsheet for everything", in_joke: "the spreadsheet for the family Secret Santa" },
  { name: "Priya", pronouns: "she/her", age_band: "adult", job: "vet", hobby: "trail running", habit: "brings snacks for everyone", in_joke: "rescued a goat at a wedding" },
  { name: "Jordan", pronouns: "they/them", age_band: "adult", job: "graphic designer", hobby: "thrift shopping", habit: "rates every meal out of ten", in_joke: "the 'vintage' jacket that turned out to be Nana's" },
  { name: "Nana Joy", pronouns: "she/her", age_band: "older", job: "retired farmer", hobby: "cryptic crosswords", habit: "cheats at cards and denies it", in_joke: "'I'm not deaf, I'm ignoring you'" },
  { name: "Sam", pronouns: "he/him", age_band: "teen", job: "high school student", hobby: "gaming", habit: "always hungry", in_joke: "ate the whole birthday cake in 2022" },
  { name: "Leilani", pronouns: "she/her", age_band: "adult", job: "lawyer", hobby: "ukulele", habit: "argues for fun", in_joke: "won the family quiz six years running" },
  { name: "Ben", pronouns: "he/him", age_band: "adult", job: "chef", hobby: "surfing", habit: "critiques everyone's barbecue", in_joke: "set the tea towel on fire at Christmas" },
  { name: "Grace", pronouns: "she/her", age_band: "adult", job: "pilot", hobby: "baking", habit: "narrates everything like a flight announcement", in_joke: "'please return your seats to the upright position'" },
  { name: "Hemi", pronouns: "he/him", age_band: "adult", job: "farmer", hobby: "rugby coaching", habit: "can fix anything with number 8 wire", in_joke: "fixed the car with a sock" },
];

async function main() {
  const storyId = process.argv[2] ?? "death-at-pukeko-bay";
  const count = Number(process.argv[3] ?? 8);
  const customSetting = process.argv[4] ?? ""; // e.g. "Mum's 60th at the Raglan surf club"
  const engine = getEngine(storyId);
  if (!engine) throw new Error(`No story ${storyId}`);
  const store = getStore();

  const id = randomUUID();
  const photoDir = path.join(process.cwd(), "scripts", "sample-photos");
  const photos = (await fs.readdir(photoDir).catch(() => [] as string[])).filter((f) => f.endsWith(".jpg"));

  const guests: GuestInput[] = [];
  for (let i = 0; i < count; i++) {
    const g: GuestInput = { ...SAMPLE[i % SAMPLE.length], id: `g${i + 1}`, protected_from_killer: i === 6, prefers_small_role: i === 7 };
    if (i >= SAMPLE.length) g.name = `${g.name} ${i}`;
    if (photos.length && i % 4 !== 3) {
      const key = `${id}/g${i + 1}.jpg`;
      await store.putFile("photos", key, await fs.readFile(path.join(photoDir, photos[i % photos.length])), "image/jpeg");
      g.photo_key = key;
    }
    guests.push(g);
  }
  guests[0].partner_guest_id = "g2";
  guests[1].partner_guest_id = "g1";

  const now = new Date().toISOString();
  const order: Order = {
    id,
    created_at: now,
    updated_at: now,
    status: "paid",
    email: "test@example.com",
    story_id: storyId,
    customisation: {
      ...defaultCustomisation(engine),
      pet: "Biscuit the labrador",
      dinner_menu: "Hāngī, followed by pavlova",
      party_date: "2027-01-16",
      party_address: "12 Example Road",
      host_name: "Sue",
      invite_message: "BYO torch. And an alibi.",
      tone: "cosy",
      custom_setting: customSetting,
    },
    guests,
    amount_cents: priceForGuests(count, !!customSetting),
    currency: "nzd",
    attempts: 0,
  };
  await store.createOrder(order);
  console.log(`Writer: ${writerMode()} · story: ${engine.title} · ${count} guests · order ${id}`);
  const t = Date.now();
  const done = await processOrder(id);
  console.log(`Status: ${done.status} in ${((Date.now() - t) / 1000).toFixed(1)}s${done.error ? ` · error: ${done.error}` : ""}`);
  for (const f of done.kit_files ?? []) console.log(`  ${f.key}`);
  if (done.status !== "delivered") process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
