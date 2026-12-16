/**
 * Builds the free sample kit shown on the website (public/sample/sample-kit.pdf)
 * from hand-written content in samples/pukeko-sample.json and the illustrative
 * portraits in samples/photos/.
 *   npm run build:sample
 * The sample shows one guest's invitation and booklet, the newspaper and the
 * Round 1 clues, without spoiling the solution.
 */
import React from "react";
import { promises as fs } from "fs";
import path from "path";
import { Document, Page, Text, View, renderToBuffer } from "@react-pdf/renderer";
import sample from "../samples/pukeko-sample.json";
import { getEngine, resolveEngine, defaultCustomisation, applyCustomisation } from "../src/lib/engines";
import { registerFonts, s, C } from "../src/lib/pdf/theme";
import { BookletPages, CastStrip, Chrome, EvidenceRoundPage, Heading, InvitationPage, Kicker, NewspaperPage, Rule, type KitView } from "../src/lib/pdf/documents";
import type { CharacterContent, GuestInput, SharedContent } from "../src/lib/types";

const DOC = "Free preview";

async function main() {
  registerFonts();
  const base = getEngine(sample.story_id)!;
  const c = { ...defaultCustomisation(base), party_date: "2027-01-16", party_time: "6.30 pm", host_name: "Aroha", invite_message: "BYO torch. And an alibi." };
  const engine = resolveEngine(base, c);
  const guests = sample.guests as GuestInput[];
  const assignments = sample.assignments as Record<string, string>;
  const names = sample.names as Record<string, string>;
  const extras = sample.extras as Record<string, { key: string; value: string }[]>;

  const photos: Record<string, Buffer | undefined> = {};
  for (const g of guests) photos[g.id] = await fs.readFile(path.join(process.cwd(), "samples", "photos", `${g.id}.jpg`)).catch(() => undefined);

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
    photos,
    roleTitle: (id) => engine.core_roles.find((r) => r.id === id)?.title ?? id,
  };
  const shown = characters.find((x) => x.guest_id === sample.show_guest)!;
  const showName = guests.find((g) => g.id === sample.show_guest)!.name;

  const doc = (
    <Document title="WHODUNNIT? The Great Kiwi Murder Mystery: free preview">
      <Page size="A4" style={s.page}>
        <Chrome v={v} crumbs={["A stormy weekend", "Aotearoa"]} doc={DOC} />
        <Kicker parts={["A murder mystery starring your guests"]} />
        <Text style={[s.h1, { fontSize: 44 }]}>{v.title}</Text>
        <Text style={[s.lede, { fontSize: 16.5 }]}>
          At 8.31 pm, the lights were out. {showName} knows exactly who could give her an alibi. She&apos;d rather you didn&apos;t ask.
        </Text>
        <View style={{ marginTop: 10 }}>
          <CastStrip v={v} ids={guests.map((g) => g.id)} />
        </View>
        <Rule />
        <Heading top={0} size={22}>{`Try being ${showName} for a minute.`}</Heading>
        <Text style={{ fontSize: 12.5, lineHeight: 1.5, marginBottom: 14 }}>
          Imagine you&apos;ve told the host three things about {showName}. She used to teach, she grows prize roses and nobody is allowed to
          mention the pavlova of 2019. Now see where those details turn up.
        </Text>
        {[
          ["02", "The invitation", "Find out who you're playing and what to wear."],
          ["03–04", "Your private booklet", "Learn your secret. Practise what you'll say if someone asks."],
          ["05–06", "The case", "Read the local paper and see what the first three clues prove."],
        ].map(([n, t, d]) => (
          <View key={n} style={{ flexDirection: "row", marginBottom: 9 }}>
            <Text style={[s.label, { width: 56, fontSize: 9 }]}>{n}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: 700, color: C.green, fontSize: 11 }}>{t}</Text>
              <Text>{d}</Text>
            </View>
          </View>
        ))}
        <View style={[s.panel, { marginTop: 14, paddingVertical: 14 }]}>
          <Kicker parts={["6–16 guests + 1 host", "Ages 16+", "2–2½ hours"]} style={{ marginBottom: 5 }} />
          <Text style={{ marginBottom: 10 }}>
            The full kit adds a role for every guest, a host guide, three rounds of evidence, two votes, name tags, accusation slips and a
            sealed solution.
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <Text style={{ backgroundColor: C.green, color: C.paper, fontWeight: 700, paddingVertical: 8, paddingHorizontal: 22 }}>
              Personalise Pūkeko Bay at whodunnit.nz
            </Text>
            <Text style={{ fontWeight: 700, color: C.green }}>From NZ$19.99 per party</Text>
          </View>
        </View>
        <Text style={[s.small, { textAlign: "center", marginTop: 4, fontSize: 8 }]}>Fictional cast and illustrative portraits. The solution stays secret.</Text>
      </Page>
      <InvitationPage v={v} ch={shown} doc={DOC} />
      <BookletPages v={v} ch={shown} doc={DOC} />
      <NewspaperPage v={v} doc={DOC} />
      <EvidenceRoundPage v={v} round={1} doc={DOC}>
        <View wrap={false}>
          <Heading top={6}>Your turn at the table</Heading>
          <Text style={{ marginBottom: 12 }}>
            Ask {showName} where she was at 8.31 pm. Check the blackout times in the Gazette. Was the power back on? Who could confirm her
            alibi?
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <Text style={{ backgroundColor: C.green, color: C.paper, fontWeight: 700, paddingVertical: 8, paddingHorizontal: 18 }}>
              Create your own party kit
            </Text>
            <Text style={{ fontWeight: 700, color: C.green }}>Explore all four Kiwi stories at whodunnit.nz</Text>
          </View>
        </View>
      </EvidenceRoundPage>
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
