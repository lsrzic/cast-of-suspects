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
import { getEngine, resolveEngine, defaultCustomisation, applyCustomisation, fillRolePlaceholders } from "../src/lib/engines";
import { registerFonts, s, C } from "../src/lib/pdf/theme";
import { BookletPages, InvitationPage, NewspaperPage, type KitView } from "../src/lib/pdf/documents";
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
    <Document title="Cast of Suspects: sample kit">
      <Page size="A4" style={[s.page, { justifyContent: "center" }]}>
        <Text style={s.kicker}>Free sample</Text>
        <Text style={[s.h1, { fontSize: 40 }]}>{v.title}</Text>
        <Text style={[s.p, { fontSize: 14 }]}>
          This sample shows a few pages from a real kit, written for an example family of six. Your kit is written around your own
          guests, with their photos where you see the initials.
        </Text>
        <View style={s.rule} />
        <Text style={s.h3}>In this sample</Text>
        <Text style={s.p}>• Sue&apos;s invitation and character booklet (Sue is one of the six suspects)</Text>
        <Text style={s.p}>• The newspaper front page starring the guests</Text>
        <Text style={s.p}>• The Round 1 evidence cards</Text>
        <Text style={s.h3}>In a full kit you also get</Text>
        <Text style={s.p}>
          A booklet and invitation for every guest, the host guide with read-aloud scenes and the sealed solution, evidence for all three
          rounds, two group votes on what happens next, accusation slips and name tags.
        </Text>
        <Text style={[s.p, { color: C.plum, marginTop: 20 }]}>No spoilers: the killer isn&apos;t revealed in this sample.</Text>
      </Page>
      <InvitationPage v={v} ch={shown} />
      <BookletPages v={v} ch={shown} />
      <NewspaperPage v={v} />
      <Page size="A4" style={s.page}>
        <Text style={s.kicker}>Evidence · Round 1</Text>
        {engine.evidence
          .filter((x) => x.round === 1)
          .map((x) => (
            <View key={x.id} style={[s.card, { borderStyle: "dashed" }]} wrap={false}>
              <Text style={{ fontSize: 9, color: C.gold, letterSpacing: 1 }}>EVIDENCE {x.id}</Text>
              <Text style={[s.h3, { marginTop: 2 }]}>{fillRolePlaceholders(x.title, characters)}</Text>
              <Text style={{ fontFamily: "Serif" }}>{fillRolePlaceholders(x.content, characters)}</Text>
            </View>
          ))}
      </Page>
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
