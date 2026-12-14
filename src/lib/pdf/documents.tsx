import React from "react";
import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import { C, s } from "./theme";
import type { CharacterContent, Customisation, Engine, GuestInput, SharedContent } from "../types";
import { fillRolePlaceholders } from "../engines";

export interface KitView {
  engine: Engine; // already customised
  title: string;
  c: Customisation;
  shared: SharedContent;
  characters: CharacterContent[];
  guests: GuestInput[];
  photos: Record<string, Buffer | undefined>; // guest id -> jpeg
  roleTitle: (roleId: string) => string;
}

const fill = (v: KitView, t: string) => fillRolePlaceholders(t, v.characters);

function Bullets({ items }: { items: string[] }) {
  return (
    <View>
      {items.map((t, i) => (
        <View key={i} style={s.bullet}>
          <Text style={s.bulletDot}>•</Text>
          <Text style={s.bulletText}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

function Footer({ v }: { v: KitView }) {
  return (
    <Text
      style={s.footer}
      fixed
      render={({ pageNumber, totalPages }) => `${v.title}  ·  page ${pageNumber} of ${totalPages}`}
    />
  );
}

function Photo({ v, guestId, size }: { v: KitView; guestId: string; size: number }) {
  const data = v.photos[guestId];
  if (!data) {
    const g = v.guests.find((x) => x.id === guestId);
    const initials = (g?.name ?? "?")
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    return (
      <View style={{ width: size, height: size, backgroundColor: C.plum, borderRadius: 4, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontFamily: "Display", fontSize: size / 2.6, color: C.gold }}>{initials}</Text>
      </View>
    );
  }
  // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt
  return <Image src={{ data, format: "jpg" }} style={{ width: size, height: size, objectFit: "cover", borderRadius: 4 }} />;
}

const rounds = (e: Engine) => [...new Set(e.evidence.map((x) => x.round))].sort();

// ------------------------------------------------------------------
// Host guide
// ------------------------------------------------------------------

export function HostGuide({ v }: { v: KitView }) {
  const e = v.engine;
  const castRows = v.characters
    .map((ch) => ({ ch, g: v.guests.find((g) => g.id === ch.guest_id)! }))
    .sort((a, b) => Number(!!e.optional_roles.find((o) => o.id === a.ch.role_id)) - Number(!!e.optional_roles.find((o) => o.id === b.ch.role_id)));

  return (
    <Document title={`${v.title}: Host Guide`}>
      <Page size="A4" style={s.page}>
        <Text style={s.kicker}>Host guide · keep this secret</Text>
        <Text style={s.h1}>{v.title}</Text>
        <Text style={[s.p, s.italic]}>{v.shared.title_line}</Text>
        <View style={s.rule} />
        <Text style={s.h2}>Before the party</Text>
        <Bullets
          items={[
            "About a week before: send each guest their invitation (in the invitations file) so they can plan costumes.",
            `Dress code: ${v.c.dress_code}.`,
            "A few days before: give each guest their own character booklet. Ask them not to read anyone else's.",
            "Print the evidence pack and cut out the cards. Put each round's cards in an envelope marked with the round number.",
            "Put the vote cards for each vote in two envelopes marked A and B.",
            "Print the newspaper and leave copies around as people arrive.",
            "Print the accusation slips and name tags.",
            "Seal the last section of this guide (the solution) in an envelope, or just don't read ahead!",
          ]}
        />
        <Text style={s.h2}>Running order (about {e.duration_minutes[0] / 60}–{e.duration_minutes[1] / 60} hours)</Text>
        <Bullets
          items={[
            "Arrivals and drinks (15 min): hand out name tags and the newspaper.",
            "Opening (5 min): read the opening scene aloud.",
            ...rounds(e).map(
              (r) =>
                `Round ${r} (20–25 min): read the round scene, everyone reads their Round ${r} section and mingles, then hand out the Round ${r} evidence.${
                  e.votes.find((x) => x.after_round === r) ? " Then hold the group vote." : ""
                }`,
            ),
            "Accusations (10 min): everyone fills in a slip.",
            "The reveal (10 min): read the solution, then the killer reads their confession.",
          ]}
        />
        <Text style={s.h2}>Who&apos;s who</Text>
        <Text style={[s.p, s.muted]}>For your eyes only. Guests only know their own role.</Text>
        {castRows.map(({ ch, g }) => (
          <View key={ch.guest_id} style={{ flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: C.line, paddingVertical: 3 }}>
            <Text style={{ width: "30%" }}>{g.name}</Text>
            <Text style={{ width: "35%", fontWeight: 700 }}>{ch.character_name}</Text>
            <Text style={{ width: "35%" }}>{v.roleTitle(ch.role_id).replace(" (the killer)", "")}</Text>
          </View>
        ))}
        <Footer v={v} />
      </Page>

      <Page size="A4" style={s.page}>
        <Text style={s.kicker}>Read aloud</Text>
        <Text style={s.h2}>{v.c.host_plays_detective ? "You, the detective" : "You, the narrator"}</Text>
        <Text style={s.readAloud}>{v.shared.detective_intro}</Text>
        <Text style={s.h2}>The opening</Text>
        <Text style={s.readAloud}>{v.shared.opening_scene}</Text>
        {rounds(e).map((r) => {
          const scene = v.shared.round_scenes.find((x) => x.round === r)?.scene ?? "";
          const vote = e.votes.find((x) => x.after_round === r);
          const voteIntro = v.shared.vote_intros.find((x) => x.after_round === r)?.intro;
          return (
            <View key={r} wrap>
              <Text style={s.h2}>Round {r}</Text>
              <Text style={s.readAloud}>{scene}</Text>
              <Text style={s.h3}>Hand out at the end of Round {r}</Text>
              <Bullets items={e.evidence.filter((x) => x.round === r).map((x) => `${x.id}: ${fill(v, x.title)}`)} />
              {vote ? (
                <View>
                  <Text style={s.h3}>Group vote: {vote.question}</Text>
                  {voteIntro ? <Text style={s.readAloud}>{voteIntro}</Text> : null}
                  <Text style={s.p}>
                    Read out the options, take a show of hands, then open only the winning envelope and read its scene and card
                    aloud. If it&apos;s a tie, you choose.
                  </Text>
                  <Bullets items={vote.options.map((o) => `${o.id}: ${o.label}`)} />
                  <Text style={[s.p, s.muted]}>Either choice keeps the mystery solvable. The other envelope stays sealed.</Text>
                </View>
              ) : null}
            </View>
          );
        })}
        <Footer v={v} />
      </Page>

      <Page size="A4" style={s.page}>
        <Text style={[s.kicker, { color: C.red }]}>Solution · do not read until the end</Text>
        <Text style={s.h1}>Whodunnit</Text>
        {(() => {
          const killer = v.characters.find((ch) => ch.role_id === e.killer_role)!;
          const g = v.guests.find((x) => x.id === killer.guest_id)!;
          return (
            <View>
              <Text style={s.h2}>
                {killer.character_name} ({g.name}), {v.roleTitle(e.killer_role).replace(" (the killer)", "")}
              </Text>
              <Text style={s.p}>{fill(v, e.solution.motive)}</Text>
              <Text style={s.h3}>How the clues prove it</Text>
              <Bullets items={e.solution.reasoning.map((r) => fill(v, r))} />
              <Text style={s.h3}>What really happened</Text>
              {e.timeline.map((t, i) => (
                <View key={i} style={{ flexDirection: "row", marginBottom: 2 }}>
                  <Text style={{ width: 58, fontWeight: 700 }}>{to12h(t.time)}</Text>
                  <Text style={{ flex: 1 }}>{fill(v, t.event)}</Text>
                </View>
              ))}
              <Text style={s.h2}>The confession</Text>
              <Text style={[s.p, s.muted]}>Ask {g.name} to stand up and read this aloud.</Text>
              <Text style={s.readAloud}>{v.shared.killer_confession}</Text>
              <Text style={s.h2}>To finish</Text>
              <Text style={s.readAloud}>{v.shared.closing_scene}</Text>
            </View>
          );
        })()}
        <Footer v={v} />
      </Page>
    </Document>
  );
}

// ------------------------------------------------------------------
// Character booklets
// ------------------------------------------------------------------

export function BookletPages({ v, ch }: { v: KitView; ch: CharacterContent }) {
  const g = v.guests.find((x) => x.id === ch.guest_id)!;
  const isKiller = ch.role_id === v.engine.killer_role;
  return (
    <Page size="A4" style={s.page}>
      <Text style={s.kicker}>Character booklet for {g.name} · don&apos;t show anyone</Text>
      <View style={{ flexDirection: "row", gap: 14, marginBottom: 8 }}>
        <Photo v={v} guestId={g.id} size={110} />
        <View style={{ flex: 1 }}>
          <Text style={s.h1}>{ch.character_name}</Text>
          <Text style={[s.italic, { color: C.plum, marginBottom: 4 }]}>{ch.tagline}</Text>
          <Text style={s.muted}>{v.roleTitle(ch.role_id).replace(" (the killer)", "")}</Text>
        </View>
      </View>
      {isKiller ? (
        <View style={s.secret}>
          <Text style={{ fontWeight: 700, marginBottom: 2 }}>You are the killer.</Text>
          <Text>Keep it secret until the very end. Lie, deflect and have fun.</Text>
        </View>
      ) : null}
      <Text style={s.h3}>Who you are</Text>
      <Text style={s.p}>{ch.intro}</Text>
      <Text style={s.p}>
        <Text style={{ fontWeight: 700 }}>You and {v.engine.victim.short}: </Text>
        {ch.relationship_to_victim}
      </Text>
      <Text style={s.p}>
        <Text style={{ fontWeight: 700 }}>What to wear: </Text>
        {ch.costume_tip}
      </Text>
      {ch.in_joke_moment ? (
        <Text style={s.p}>
          <Text style={{ fontWeight: 700 }}>Your moment: </Text>
          {ch.in_joke_moment}
        </Text>
      ) : null}
      {[...ch.rounds]
        .sort((a, b) => a.round - b.round)
        .map((r) => (
          <View key={r.round} wrap={false} style={s.card}>
            <Text style={[s.h3, { marginTop: 0 }]}>Round {r.round}</Text>
            {r.reveal.length ? (
              <>
                <Text style={{ fontWeight: 700 }}>Share:</Text>
                <Bullets items={r.reveal} />
              </>
            ) : null}
            {r.hide.length ? (
              <>
                <Text style={{ fontWeight: 700 }}>Keep secret:</Text>
                <Bullets items={r.hide} />
              </>
            ) : null}
            {r.ask.length ? (
              <>
                <Text style={{ fontWeight: 700 }}>Ask around:</Text>
                <Bullets items={r.ask} />
              </>
            ) : null}
          </View>
        ))}
      <Footer v={v} />
    </Page>
  );
}

export function Booklets({ v, only }: { v: KitView; only?: string }) {
  const list = v.characters.filter((ch) => !only || ch.guest_id === only);
  return (
    <Document title={`${v.title}: Character booklets`}>
      {list.map((ch) => (
        <BookletPages key={ch.guest_id} v={v} ch={ch} />
      ))}
    </Document>
  );
}

// ------------------------------------------------------------------
// Invitations
// ------------------------------------------------------------------

export function InvitationPage({ v, ch }: { v: KitView; ch: CharacterContent }) {
  const g = v.guests.find((x) => x.id === ch.guest_id)!;
  return (
    <Page size="A5" style={[s.page, { backgroundColor: C.plum, color: C.paper, textAlign: "center", padding: 30 }]}>
      <Text style={[s.kicker, { color: C.gold }]}>You are invited to a murder</Text>
      <Text style={[s.h1, { color: C.paper, fontSize: 26 }]}>{v.title}</Text>
      <View style={{ alignItems: "center", marginVertical: 10 }}>
        <Photo v={v} guestId={g.id} size={120} />
      </View>
      <Text style={{ fontSize: 13, marginBottom: 2 }}>{g.name}, you will be playing</Text>
      <Text style={{ fontFamily: "Display", fontSize: 20, color: C.gold, marginBottom: 8 }}>{ch.character_name}</Text>
      <Text style={[s.p, { fontFamily: "Serif" }]}>{ch.invitation_teaser}</Text>
      <View style={{ borderTopWidth: 1, borderTopColor: C.gold, marginVertical: 8 }} />
      {v.c.party_date ? <Text>When: {formatDate(v.c.party_date)}{v.c.party_time ? `, ${v.c.party_time}` : ""}</Text> : null}
      {v.c.party_address ? <Text>Where: {v.c.party_address}</Text> : null}
      <Text>Dress code: {v.c.dress_code}</Text>
      {v.c.invite_message ? <Text style={{ marginTop: 6, fontStyle: "italic" }}>{v.c.invite_message}</Text> : null}
      {v.c.host_name ? <Text style={{ marginTop: 6 }}>From {v.c.host_name}</Text> : null}
    </Page>
  );
}

export function Invitations({ v, only }: { v: KitView; only?: string }) {
  const list = v.characters.filter((ch) => !only || ch.guest_id === only);
  return (
    <Document title={`${v.title}: Invitations`}>
      {list.map((ch) => (
        <InvitationPage key={ch.guest_id} v={v} ch={ch} />
      ))}
    </Document>
  );
}

function to12h(t: string) {
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return t;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// ------------------------------------------------------------------
// Evidence pack, vote cards, accusation slips, name tags
// ------------------------------------------------------------------

export function EvidencePack({ v }: { v: KitView }) {
  const e = v.engine;
  return (
    <Document title={`${v.title}: Evidence pack`}>
      {rounds(e).map((r) => (
        <Page key={r} size="A4" style={s.page}>
          <Text style={s.kicker}>Evidence · Round {r} · don&apos;t open until the host says</Text>
          {e.evidence
            .filter((x) => x.round === r)
            .map((x) => (
              <View key={x.id} style={[s.card, { borderStyle: "dashed" }]} wrap={false}>
                <Text style={{ fontSize: 9, color: C.gold, letterSpacing: 1 }}>EVIDENCE {x.id}</Text>
                <Text style={[s.h3, { marginTop: 2 }]}>{fill(v, x.title)}</Text>
                <Text style={{ fontFamily: "Serif" }}>{fill(v, x.content)}</Text>
              </View>
            ))}
          <Footer v={v} />
        </Page>
      ))}
      {e.votes.map((vote) => (
        <Page key={vote.after_round} size="A4" style={s.page}>
          <Text style={s.kicker}>Group vote after Round {vote.after_round} · cut along the line</Text>
          <Text style={s.h2}>{vote.question}</Text>
          {vote.options.map((o) => (
            <View key={o.id} style={[s.card, { borderStyle: "dashed", minHeight: 280 }]} wrap={false}>
              <Text style={{ fontFamily: "Display", fontSize: 26, color: C.plum }}>Envelope {o.id}</Text>
              <Text style={[s.h3, { marginTop: 2 }]}>{o.label}</Text>
              <Text style={s.readAloud}>{fill(v, o.scene)}</Text>
              <Text style={{ fontSize: 9, color: C.gold, letterSpacing: 1, marginTop: 6 }}>BONUS EVIDENCE</Text>
              <Text style={s.h3}>{fill(v, o.bonus_evidence.title)}</Text>
              <Text style={{ fontFamily: "Serif" }}>{fill(v, o.bonus_evidence.content)}</Text>
            </View>
          ))}
          <Footer v={v} />
        </Page>
      ))}
      <Page size="A4" style={s.page}>
        <Text style={s.kicker}>Accusation slips · one per guest</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {v.characters.map((ch) => (
            <View key={ch.guest_id} style={[s.card, { width: "47%", borderStyle: "dashed" }]} wrap={false}>
              <Text style={{ fontFamily: "Display", fontSize: 14, color: C.plum }}>J&apos;accuse!</Text>
              <Text style={{ fontSize: 9, marginBottom: 8 }}>From: {ch.character_name}</Text>
              <Text style={{ marginBottom: 14 }}>The killer is: ____________________</Text>
              <Text style={{ marginBottom: 14 }}>Because: _______________________</Text>
              <Text>_______________________________</Text>
            </View>
          ))}
        </View>
        <Footer v={v} />
      </Page>
      <Page size="A4" style={s.page}>
        <Text style={s.kicker}>Name tags · cut out</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {v.characters.map((ch) => (
            <View
              key={ch.guest_id}
              style={{ width: "48%", height: 90, borderWidth: 1, borderColor: C.plum, borderRadius: 6, padding: 10, flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: "#fff" }}
              wrap={false}
            >
              <Photo v={v} guestId={ch.guest_id} size={60} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 8, color: C.gold }}>HELLO, MY NAME IS</Text>
                <Text style={{ fontFamily: "Display", fontSize: 15, color: C.plum }}>{ch.character_name}</Text>
              </View>
            </View>
          ))}
        </View>
        <Footer v={v} />
      </Page>
    </Document>
  );
}

// ------------------------------------------------------------------
// Newspaper
// ------------------------------------------------------------------

export function Newspaper({ v }: { v: KitView }) {
  return (
    <Document title={`${v.title}: ${v.shared.newspaper.masthead}`}>
      <NewspaperPage v={v} />
    </Document>
  );
}

export function NewspaperPage({ v }: { v: KitView }) {
  const n = v.shared.newspaper;
  const featured = v.characters.filter((ch) => v.engine.core_roles.some((r) => r.id === ch.role_id)).slice(0, 6);
  return (
      <Page size="A4" style={[s.page, { backgroundColor: "#f4efe3", fontFamily: "Serif" }]}>
        <Text style={{ fontFamily: "Display", fontSize: 38, textAlign: "center", color: C.ink, lineHeight: 1.25 }}>{n.masthead}</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between", borderTopWidth: 2, borderBottomWidth: 1, borderColor: C.ink, paddingVertical: 2, marginBottom: 10, fontSize: 9 }}>
          <Text>{v.c.party_date ? formatDate(v.c.party_date) : "Special edition"}</Text>
          <Text>{n.weather}</Text>
          <Text>Price: one alibi</Text>
        </View>
        <Text style={{ fontFamily: "Display", fontSize: 28, lineHeight: 1.1, marginBottom: 8 }}>{n.headline}</Text>
        <View style={{ flexDirection: "row", gap: 14 }}>
          <View style={{ flex: 3 }}>
            <Text style={{ fontSize: 11, textAlign: "justify" }}>{n.lead_story}</Text>
            <Text style={[s.h3, { fontFamily: "Display", fontSize: 16, color: C.ink, marginTop: 14 }]}>Pictured at the scene</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {featured.map((ch) => (
                <View key={ch.guest_id} style={{ width: 100 }}>
                  <Photo v={v} guestId={ch.guest_id} size={100} />
                  <Text style={{ fontSize: 8, marginTop: 2 }}>{ch.character_name}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={{ flex: 2, borderLeftWidth: 1, borderLeftColor: C.ink, paddingLeft: 10 }}>
            <Text style={{ fontFamily: "Display", fontSize: 16, marginBottom: 6 }}>Overheard</Text>
            {n.gossip_items.map((gi, i) => (
              <Text key={i} style={{ fontSize: 10, marginBottom: 8 }}>
                {gi}
              </Text>
            ))}
          </View>
        </View>
      </Page>
  );
}
