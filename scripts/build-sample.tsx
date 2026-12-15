/**
 * Builds the free sample kit shown on the website (public/sample/sample-kit.pdf)
 * from hand-written content in samples/pukeko-sample.json.
 *   npx tsx scripts/build-sample.tsx
 * The sample shows one guest's invitation and booklet, the newspaper and the
 * Round 1 evidence, without spoiling the solution.
 */
import React from "react";
import { promises as fs } from "fs";
import path from "path";
import { Document, Page, Text, View, renderToBuffer } from "@react-pdf/renderer";
import sample from "../samples/pukeko-sample.json";
import { getEngine, resolveEngine, defaultCustomisation, applyCustomisation } from "../src/lib/engines";
import { registerFonts, s, C } from "../src/lib/pdf/theme";
import { BookletPages, EvidenceRoundPage, InvitationPage, NewspaperPage, Sprig, type KitView } from "../src/lib/pdf/documents";
import type { CharacterContent, GuestInput, SharedContent } from "../src/lib/types";

async function main() {
  registerFonts();
  const base = getEngine(sample.story_id)!;
  const c = { ...defaultCustomisation(base), party_date: "2027-01-16", party_time: "6:30 pm", host_name: "Aroha", invite_message: "BYO torch. And an alibi." };
  const engine = resolveEngine(base, c);
  const guests = sample.guests as GuestInput[];
  const assignments = sample.assignments as Record<string, string>;
  const names = sample.names as Record<string, string>;
  const extras = sample.extras as Record<string, { key: string; value: string }[]>;

  const characters: CharacterContent[] = guests.map((g) => ({
    guest_id: g.id,
    role_id: assignments[g.id],
    character_name: names[g.id],
    tagline: "",
    intro: "",
    relationship_to_victim: "",
    costume_tip: "",
    rounds: [],
    in_joke_moment: "",
    invitation_teaser: "",
    extras: extras[g.id] ?? [],
    ...(g.id === sample.show_guest ? sample.character : {}),
  }));

  const v: KitView = {
    engine,
    title: applyCustomisation(base.title_template, c),
    c,
    shared: sample.shared as SharedContent,
    characters,
    guests,
    photos: {},
    roleTitle: (id) => engine.core_roles.find((r) => r.id === id)?.title ?? id,
  };
  const shown = characters.find((x) => x.guest_id === sample.show_guest)!;

  const doc = (
    <Document title="WHODUNNIT? The Great Kiwi Murder Mystery: sample kit">
      <Page size="A4" style={[s.page, { paddingTop: 60 }]}>
        <View style={{ position: "absolute", top: 34, right: 30 }}>
          <Sprig size={190} opacity={0.9} />
        </View>
        <Text style={[s.kicker, { marginTop: 90 }]}>WHODUNNIT? · free sample</Text>
        <Text style={[s.h1, { fontSize: 44 }]}>{v.title}</Text>
        <Text style={[s.lede, { fontSize: 13, maxWidth: 400, marginTop: 6 }]}>
          A few pages from a real kit, written for an example family of six. Your kit is written around your own guests, with their
          photos where you see the initials.
        </Text>
        <View style={[s.rule, { marginVertical: 22 }]} />
        <View style={{ flexDirection: "row", gap: 28 }}>
          <View style={{ flex: 1 }}>
            <Text style={[s.label, { marginBottom: 8 }]}>In this sample</Text>
            {[
              "Sue's invitation and character booklet (Sue is one of the six suspects)",
              "The newspaper front page starring the guests",
              "The Round 1 evidence cards",
            ].map((t) => (
              <View key={t} style={s.bullet}>
                <View style={s.bulletDot} />
                <Text style={s.bulletText}>{t}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.label, { marginBottom: 8 }]}>In a full kit you also get</Text>
            <Text style={s.p}>
              A booklet and invitation for every guest, the host guide with read-aloud scenes and the sealed solution, evidence for all
              three rounds, two group votes on what happens next, accusation slips and name tags.
            </Text>
          </View>
        </View>
        <View style={{ marginTop: 26, backgroundColor: C.paperDeep, borderRadius: 6, paddingVertical: 10, paddingHorizontal: 14 }}>
          <Text style={{ color: C.green, fontWeight: 700 }}>No spoilers: the killer isn&apos;t revealed in this sample.</Text>
        </View>
      </Page>
      <InvitationPage v={v} ch={shown} />
      <BookletPages v={v} ch={shown} />
      <NewspaperPage v={v} />
      <EvidenceRoundPage v={v} round={1} />
    </Document>
  );

  const out = path.join(process.cwd(), "public", "sample", "sample-kit.pdf");
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, await renderToBuffer(doc));
  console.log(`Wrote ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
