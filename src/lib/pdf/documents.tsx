import React from "react";
import { Circle, Document, Image, Line, Page, Svg, Text, View } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/types";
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
const plainRole = (v: KitView, id: string) => v.roleTitle(id).replace(" (the killer)", "");
const rounds = (e: Engine) => [...new Set(e.evidence.map((x) => x.round))].sort();
const guestOf = (v: KitView, id: string) => v.guests.find((g) => g.id === id)!;
const pad2 = (n: number) => String(n).padStart(2, "0");

// ------------------------------------------------------------------
// Shared pieces
// ------------------------------------------------------------------

/** The WHODUNNIT? mark: a magnifying glass in a green disc. */
function Logo({ size = 16 }: { size?: number }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Circle cx={12} cy={12} r={12} fill={C.green} />
      <Circle cx={10.6} cy={10.6} r={4.6} stroke={C.gold} strokeWidth={1.8} fill="none" />
      <Line x1={14} y1={14} x2={17.6} y2={17.6} stroke={C.gold} strokeWidth={2.2} />
    </Svg>
  );
}

/** Running header and footer on every A4 page, like the preview kit. */
export function Chrome({ v, crumbs, doc }: { v: KitView; crumbs: string[]; doc: string }) {
  const place = v.c.area_name || v.engine.title;
  return (
    <>
      <View style={s.header} fixed>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
          <Logo />
          <Text style={{ fontFamily: "Display", fontSize: 12.5, color: C.green, lineHeight: 1 }}>WHODUNNIT?</Text>
        </View>
        <Text style={s.headerDoc}>{crumbs.join("   /   ")}</Text>
      </View>
      <View style={s.footer} fixed>
        <Text>{`whodunnit.nz   /   ${place}`}</Text>
        <Text render={({ pageNumber, totalPages }) => `${doc}      ${pad2(pageNumber)} / ${pad2(totalPages)}`} />
      </View>
    </>
  );
}

export function Kicker({ parts, colour = C.rust, style }: { parts: string[]; colour?: string; style?: Style }) {
  return <Text style={[s.kicker, { color: colour }, style ?? {}]}>{parts.join("   /   ")}</Text>;
}

export function Heading({ children, size = 19, top = 16, keep = true }: { children: React.ReactNode; size?: number; top?: number; keep?: boolean }) {
  return (
    <View wrap={false} minPresenceAhead={keep ? 70 : undefined}>
      <Text style={[s.h2, { fontSize: size, marginTop: top }]}>{children}</Text>
    </View>
  );
}

export function Rule({ soft = false, space = 14 }: { soft?: boolean; space?: number }) {
  return <View style={[soft ? s.ruleSoft : s.rule, { marginVertical: space }]} />;
}

/** A label in the left column and text on the right: "WHAT TO WEAR   Gardening gloves...". */
function LabelRow({ label, children, width = 92, serif = false, last = false }: { label: string; children: React.ReactNode; width?: number; serif?: boolean; last?: boolean }) {
  return (
    <View style={{ flexDirection: "row", marginBottom: last ? 0 : 9 }} wrap={false}>
      <Text style={[s.label, { width, paddingTop: 2 }]}>{label}</Text>
      <Text style={serif ? [s.story, { flex: 1, marginBottom: 0, fontSize: 10.5 }] : { flex: 1 }}>{children}</Text>
    </View>
  );
}

function ReadAloud({ children, label = "Read aloud" }: { children: React.ReactNode; label?: string }) {
  return (
    <View style={s.readAloud} wrap={false}>
      <Text style={[s.label, { color: C.green, marginBottom: 5 }]}>{label}</Text>
      <Text style={s.readAloudText}>{children}</Text>
    </View>
  );
}

/** A filled green disc with a mono number, used for rounds. */
function Num({ n }: { n: number }) {
  return (
    <View style={{ width: 17, height: 17, borderRadius: 8.5, backgroundColor: C.green, alignItems: "center", justifyContent: "center", marginRight: 8 }}>
      <Text style={{ fontFamily: "Mono", fontSize: 7, color: C.paper, lineHeight: 1 }}>{pad2(n)}</Text>
    </View>
  );
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <View>
      {items.map((t, i) => (
        <View key={i} style={{ flexDirection: "row", marginBottom: 7 }} wrap={false}>
          <Text style={[s.label, { width: 30, fontSize: 8.5, paddingTop: 1 }]}>{pad2(i + 1)}</Text>
          <Text style={{ flex: 1 }}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** A guest's photo, square by default. Without a photo, their initials on soft green. */
function Photo({ v, guestId, size, round = false, ring }: { v: KitView; guestId: string; size: number; round?: boolean; ring?: string }) {
  const data = v.photos[guestId];
  const radius = round ? size / 2 : 0;
  let inner: React.ReactElement;
  if (!data) {
    const g = v.guests.find((x) => x.id === guestId);
    inner = (
      <View style={{ width: size, height: size, backgroundColor: C.mint, borderRadius: radius, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontFamily: "Display", fontSize: size / 2.8, color: C.green, lineHeight: 1 }}>{initialsOf(g?.name ?? "?")}</Text>
      </View>
    );
  } else {
    // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt
    inner = <Image src={{ data, format: "jpg" }} style={{ width: size, height: size, objectFit: "cover", borderRadius: radius }} />;
  }
  if (!ring) return inner;
  const gap = Math.max(2, size * 0.035);
  return (
    <View style={{ width: size + gap * 2 + 2, height: size + gap * 2 + 2, borderRadius: round ? (size + gap * 2 + 2) / 2 : 0, borderWidth: 1, borderColor: ring, padding: gap }}>
      {inner}
    </View>
  );
}

/** A row of square guest photos with first names underneath. */
export function CastStrip({ v, ids }: { v: KitView; ids: string[] }) {
  const perRow = ids.length <= 6 ? 6 : 8;
  const gap = 8;
  const width = (595.28 - 80 - gap * (perRow - 1)) / perRow;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap, marginVertical: 6 }}>
      {ids.map((id) => (
        <View key={id} style={{ width, alignItems: "center" }} wrap={false}>
          <Photo v={v} guestId={id} size={width} />
          <Text style={{ fontWeight: 700, fontSize: perRow === 6 ? 10 : 8.5, color: C.ink, marginTop: 5, textAlign: "center" }}>{guestOf(v, id).name}</Text>
        </View>
      ))}
    </View>
  );
}

// ------------------------------------------------------------------
// Host guide
// ------------------------------------------------------------------

export function HostGuide({ v }: { v: KitView }) {
  const e = v.engine;
  const castRows = v.characters
    .map((ch) => ({ ch, g: guestOf(v, ch.guest_id) }))
    .sort((a, b) => Number(!!e.optional_roles.find((o) => o.id === a.ch.role_id)) - Number(!!e.optional_roles.find((o) => o.id === b.ch.role_id)));
  // Big parties (up to 20) get tighter rows so "Who's who" still fits on one page.
  const dense = castRows.length > 10;
  const hours = `${e.duration_minutes[0] / 60}–${e.duration_minutes[1] / 60} hours`.replace("2.5", "2½").replace("1.5", "1½");
  const doc = "Host guide";

  const running: { when: string; what: string }[] = [
    { when: "15 min", what: "Arrivals and drinks. Hand out name tags and the newspaper." },
    { when: "5 min", what: "Opening. Read the opening scene aloud." },
    ...rounds(e).map((r) => ({
      when: "20–25 min",
      what: `Round ${r}. Read the round scene. Everyone reads their Round ${r} section and mingles, then hand out the Round ${r} clues.${
        e.votes.find((x) => x.after_round === r) ? " Then hold the group vote." : ""
      }`,
    })),
    { when: "10 min", what: "Accusations. Everyone fills in a slip." },
    { when: "10 min", what: "The reveal. Read the solution, then the killer reads their confession." },
  ];

  return (
    <Document title={`${v.title}: Host guide`}>
      {/* Planning */}
      <Page size="A4" style={s.page}>
        <Chrome v={v} crumbs={["Host guide", "For your eyes only"]} doc={doc} />
        <Kicker parts={["A murder mystery starring your guests"]} />
        <Text style={[s.h1, { fontSize: 38 }]}>{v.title}</Text>
        {v.shared.title_line ? <Text style={s.lede}>{v.shared.title_line}</Text> : null}

        <View style={{ marginTop: 8 }}>
          <CastStrip v={v} ids={castRows.map((r) => r.g.id)} />
        </View>

        <View style={[s.panel, { marginTop: 12 }]} wrap={false}>
          <Kicker parts={[`${v.characters.length} guests`, `${rounds(e).length} rounds`, hours]} style={{ marginBottom: 5 }} />
          <Text>
            <Text style={{ fontWeight: 700 }}>Dress code: </Text>
            {v.c.dress_code}
          </Text>
        </View>

        <Rule />
        <Heading top={0}>Before the party</Heading>
        <NumberedList
          items={[
            "About a week before, send each guest their invitation so they can plan a costume.",
            "A few days before, give each guest their own character booklet. Ask them not to read anyone else's.",
            "Print the evidence pack. Cut out the clues and put each round's cards in an envelope marked with the round number.",
            "Put the two cards for each group vote in envelopes marked A and B.",
            "Print the newspaper, accusation slips and name tags.",
            "Fold the solution pages at the back of this guide and seal them, or just don't read ahead.",
          ]}
        />
      </Page>

      {/* Who's who */}
      <Page size="A4" style={s.page}>
        <Chrome v={v} crumbs={["Host guide", "For your eyes only"]} doc={doc} />
        <Kicker parts={["The cast"]} />
        <Text style={s.h1}>Who&apos;s who</Text>
        <Text style={s.lede}>For your eyes only. Each guest only knows their own role.</Text>
        <Rule space={10} />
        {castRows.map(({ ch, g }, i) => (
          <View
            key={ch.guest_id}
            wrap={false}
            style={{ flexDirection: "row", alignItems: "center", paddingVertical: dense ? 2 : 7, borderBottomWidth: i < castRows.length - 1 ? 0.5 : 0, borderBottomColor: C.ruleSoft }}
          >
            <Photo v={v} guestId={g.id} size={dense ? 23 : 38} />
            <View style={{ flex: 1, marginLeft: dense ? 10 : 12 }}>
              <Text style={{ fontFamily: "Display", fontSize: dense ? 11 : 13, color: C.green, lineHeight: dense ? 1.1 : 1.2 }}>{ch.character_name}</Text>
              <Text style={dense ? [s.small, { fontSize: 8, lineHeight: 1.15 }] : s.small}>Played by {g.name}</Text>
            </View>
            <Text style={[s.label, { width: 150, textAlign: "right" }]}>{plainRole(v, ch.role_id)}</Text>
          </View>
        ))}
      </Page>

      {/* Script */}
      <Page size="A4" style={s.page}>
        <Chrome v={v} crumbs={["Host guide", "The script"]} doc={doc} />
        <Kicker parts={["The script"]} />
        <Text style={s.h1}>Running the game</Text>
        <Text style={s.lede}>Everything you read out, in order. The green boxes are read aloud. The rest is just for you.</Text>

        <Rule space={10} />
        <Heading top={0}>{`On the night, about ${hours}`}</Heading>
        {running.map((r, i) => (
          <LabelRow key={i} label={r.when} width={78} last={i === running.length - 1}>
            {r.what}
          </LabelRow>
        ))}

        <Heading top={20}>{v.c.host_plays_detective ? "You, the detective" : "You, the narrator"}</Heading>
        <ReadAloud>{v.shared.detective_intro}</ReadAloud>

        <Heading top={14}>The opening</Heading>
        <ReadAloud>{v.shared.opening_scene}</ReadAloud>

        {rounds(e).map((r) => {
          const scene = v.shared.round_scenes.find((x) => x.round === r)?.scene ?? "";
          const vote = e.votes.find((x) => x.after_round === r);
          const voteIntro = v.shared.vote_intros.find((x) => x.after_round === r)?.intro;
          return (
            <View key={r}>
              <Rule space={14} />
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }} wrap={false} minPresenceAhead={120}>
                <Num n={r} />
                <Text style={s.h3}>Round {r}</Text>
              </View>
              <ReadAloud>{scene}</ReadAloud>
              <View style={{ marginTop: 6 }} wrap={false}>
                <Text style={[s.label, { marginBottom: 5 }]}>Then hand out the Round {r} clues</Text>
                {e.evidence
                  .filter((x) => x.round === r)
                  .map((x) => (
                    <View key={x.id} style={{ flexDirection: "row", marginBottom: 2 }}>
                      <Text style={{ fontFamily: "Mono", fontSize: 9, width: 30, color: C.green }}>{x.id}</Text>
                      <Text style={{ flex: 1 }}>{fill(v, x.title)}</Text>
                    </View>
                  ))}
              </View>
              {vote ? (
                <View style={[s.panel, { marginTop: 12 }]} wrap={false}>
                  <Kicker parts={["Group vote", `After round ${r}`]} style={{ marginBottom: 4 }} />
                  <Text style={[s.h3, { marginBottom: 6 }]}>{vote.question}</Text>
                  {voteIntro ? <Text style={[s.story, { fontStyle: "italic", fontSize: 10.5 }]}>{voteIntro}</Text> : null}
                  {vote.options.map((o) => (
                    <View key={o.id} style={{ flexDirection: "row", marginBottom: 3 }}>
                      <Text style={{ fontFamily: "Display", fontSize: 12, color: C.rust, width: 18, lineHeight: 1.25 }}>{o.id}</Text>
                      <Text style={{ flex: 1, fontWeight: 500 }}>{o.label}</Text>
                    </View>
                  ))}
                  <Text style={[s.small, { marginTop: 5 }]}>
                    Read out the options and take a show of hands. Open only the winning envelope and read its scene and clue aloud. If
                    it&apos;s a tie, you choose. Either way the mystery stays solvable, and the other envelope stays sealed.
                  </Text>
                </View>
              ) : null}
            </View>
          );
        })}

        <Rule space={14} />
        <Heading top={0}>Accusations</Heading>
        <Text style={s.p}>
          Hand everyone an accusation slip. Give them a few minutes to write down who did it and why, then collect the slips and read a few out
          before the reveal.
        </Text>
      </Page>

      {/* Solution */}
      <Page size="A4" style={s.page}>
        <Chrome v={v} crumbs={["Host guide", "The solution"]} doc={doc} />
        {(() => {
          const killer = v.characters.find((ch) => ch.role_id === e.killer_role)!;
          const g = guestOf(v, killer.guest_id);
          return (
            <View>
              <View style={{ borderWidth: 0.8, borderStyle: "dashed", borderColor: C.rust, paddingVertical: 7, paddingHorizontal: 12, marginBottom: 18, flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={s.label}>The solution   /   don&apos;t read until the end</Text>
                <Text style={s.label}>Fold here and seal</Text>
              </View>
              <View style={{ flexDirection: "row", gap: 18, alignItems: "center" }} wrap={false}>
                <Photo v={v} guestId={g.id} size={110} />
                <View style={{ flex: 1 }}>
                  <Kicker parts={["Whodunnit", plainRole(v, e.killer_role)]} />
                  <Text style={[s.h1, { marginBottom: 2 }]}>{killer.character_name}</Text>
                  <Text style={[s.lede, { marginBottom: 0 }]}>Played by {g.name}</Text>
                </View>
              </View>
              <Rule />
              <Heading top={0}>The motive</Heading>
              <Text style={s.story}>{fill(v, e.solution.motive)}</Text>

              <Heading top={12}>How the clues prove it</Heading>
              {e.solution.reasoning.map((r, i) => (
                <View key={i} style={{ flexDirection: "row", marginBottom: 6 }} wrap={false}>
                  <Text style={[s.label, { width: 30, fontSize: 8.5, paddingTop: 1 }]}>{pad2(i + 1)}</Text>
                  <Text style={{ flex: 1 }}>{fill(v, r)}</Text>
                </View>
              ))}

              <Heading top={14}>What really happened</Heading>
              {e.timeline.map((t, i) => (
                <LabelRow key={i} label={to12h(t.time)} width={64} last={i === e.timeline.length - 1}>
                  {fill(v, t.event)}
                </LabelRow>
              ))}

              <View minPresenceAhead={140}>
                <Heading top={18}>The confession</Heading>
                <Text style={[s.p, s.muted]}>Ask {g.name} to stand up and read this aloud.</Text>
                <ReadAloud label={`${killer.character_name} reads`}>{v.shared.killer_confession}</ReadAloud>
              </View>
              <View wrap={false}>
                <Heading top={14}>To finish</Heading>
                <ReadAloud>{v.shared.closing_scene}</ReadAloud>
              </View>
            </View>
          );
        })()}
      </Page>
    </Document>
  );
}

// ------------------------------------------------------------------
// Character booklets
// ------------------------------------------------------------------

/** One round on the "Your three rounds" page: SHARE / KEEP QUIET / ASK rows. */
function RoundBlock({ n, r }: { n: number; r: CharacterContent["rounds"][number] }) {
  const rows: { label: string; text: string; secret?: boolean }[] = [
    ...r.reveal.map((t, i) => ({ label: i ? "" : "Share", text: t })),
    ...r.hide.map((t, i) => ({ label: i ? "" : "Keep quiet", text: t, secret: true })),
    ...r.ask.map((t, i) => ({ label: i ? "" : "Ask", text: t })),
  ];
  return (
    <View wrap={false} style={{ marginBottom: 4 }}>
      <Rule space={12} />
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 9 }}>
        <Num n={n} />
        <Text style={s.h3}>Round {r.round}</Text>
      </View>
      {rows.map((row, i) => (
        <View key={i} style={{ flexDirection: "row", marginBottom: 5 }}>
          <Text style={[s.label, { width: 92, paddingTop: 2, color: row.secret ? C.rust : C.greenSoft }]}>{row.label}</Text>
          <Text style={{ flex: 1 }}>{row.text}</Text>
        </View>
      ))}
    </View>
  );
}

export function BookletPages({ v, ch, doc = "Character booklet" }: { v: KitView; ch: CharacterContent; doc?: string }) {
  const g = guestOf(v, ch.guest_id);
  const isKiller = ch.role_id === v.engine.killer_role;
  const victim = v.engine.victim.short;
  const sorted = [...ch.rounds].sort((a, b) => a.round - b.round);
  const crumbs = ["Private", `${g.name} only`];
  return (
    <>
      <Page size="A4" style={s.page}>
        <Chrome v={v} crumbs={crumbs} doc={doc} />
        <View style={{ flexDirection: "row", gap: 22, alignItems: "center" }}>
          <Photo v={v} guestId={g.id} size={150} />
          <View style={{ flex: 1 }}>
            <Kicker parts={["Your role", plainRole(v, ch.role_id)]} />
            <Text style={[s.h1, { marginBottom: 4 }]}>{ch.character_name}</Text>
            {ch.tagline ? <Text style={[s.lede, { color: C.greenSoft, marginBottom: 0 }]}>{ch.tagline}</Text> : null}
          </View>
        </View>

        {isKiller ? (
          <View style={{ backgroundColor: C.green, paddingVertical: 12, paddingHorizontal: 14, marginTop: 18 }} wrap={false}>
            <Text style={{ fontFamily: "Display", fontSize: 15, color: C.paper, lineHeight: 1.2, marginBottom: 2 }}>You are the killer.</Text>
            <Text style={{ color: "#dfe8e2" }}>Keep it secret until the very end. Lie, deflect and have fun.</Text>
          </View>
        ) : null}

        <Rule space={18} />
        <Heading top={0} size={20}>{`You and ${victim}`}</Heading>
        <Text style={s.story}>{ch.intro}</Text>
        {ch.relationship_to_victim ? <Text style={[s.story, { fontStyle: "italic", color: C.rust }]}>{ch.relationship_to_victim}</Text> : null}

        <Rule soft space={14} />
        <LabelRow label="What to wear">{ch.costume_tip}</LabelRow>
        <LabelRow label="How to play" last>
          Stay in character, ask lots of questions and only give up a secret when the round says so. If you get stuck, ask one of the questions
          on your rounds page.
        </LabelRow>

        {ch.in_joke_moment ? (
          <View style={[s.readAloud, { marginTop: 18 }]} wrap={false}>
            <Text style={[s.label, { color: C.green, marginBottom: 8 }]}>Your moment</Text>
            <Text style={{ fontFamily: "Serif", fontStyle: "italic", fontSize: 14, color: C.green, lineHeight: 1.45 }}>{ch.in_joke_moment}</Text>
          </View>
        ) : null}
      </Page>

      <Page size="A4" style={s.page}>
        <Chrome v={v} crumbs={crumbs} doc={doc} />
        <Text style={s.h1}>{sorted.length === 3 ? "Your three rounds" : "Your rounds"}</Text>
        <Text style={[s.small, { marginBottom: 2 }]}>Read one round at a time, when the host starts it. Keep this page to yourself.</Text>
        {sorted.map((r, i) => (
          <RoundBlock key={r.round} n={i + 1} r={r} />
        ))}
        <Text style={{ fontFamily: "Serif", fontStyle: "italic", fontSize: 9.5, color: C.greenSoft, marginTop: 16 }}>
          Don&apos;t read this page aloud. Put the lines in your own words if you like.
        </Text>
      </Page>
    </>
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

export function InvitationPage({ v, ch, hostNote = true, doc = "Invitation" }: { v: KitView; ch: CharacterContent; hostNote?: boolean; doc?: string }) {
  const g = guestOf(v, ch.guest_id);
  const where = [v.c.party_address, !v.c.party_address ? [v.c.venue_name, v.c.area_name].filter(Boolean).join(", ") : ""].filter(Boolean)[0];
  const details = [
    v.c.party_date ? { k: "When", val: `${formatDate(v.c.party_date)}${v.c.party_time ? ` · ${v.c.party_time}` : ""}` } : null,
    where ? { k: "Where", val: where } : null,
    { k: "Dress code", val: v.c.dress_code },
  ].filter(Boolean) as { k: string; val: string }[];

  return (
    <Page size="A4" style={s.page}>
      <Chrome v={v} crumbs={["Invitation", `For ${g.name}`]} doc={doc} />
      {/* the cut line, then a double frame */}
      <View style={{ borderWidth: 0.8, borderStyle: "dashed", borderColor: C.dotted, padding: 9, marginHorizontal: 12 }}>
        <View style={{ borderWidth: 1.4, borderColor: C.green, padding: 3 }}>
          <View style={{ borderWidth: 0.5, borderColor: C.rust, paddingVertical: 30, paddingHorizontal: 34, alignItems: "center", textAlign: "center" }}>
            <Kicker parts={["You're invited to a murder"]} style={{ marginBottom: 10 }} />
            <Text style={{ fontFamily: "Display", fontSize: 28, color: C.green, lineHeight: 1.12, marginBottom: 18 }}>{v.title}</Text>

            <Photo v={v} guestId={g.id} size={118} round ring={C.green} />

            <Text style={{ fontSize: 9.5, color: C.muted, marginTop: 14 }}>{g.name}, you&apos;ll be playing</Text>
            <Text style={{ fontFamily: "Display", fontSize: 22, color: C.green, lineHeight: 1.2, marginBottom: 8 }}>{ch.character_name}</Text>
            {ch.invitation_teaser ? (
              <Text style={{ fontFamily: "Serif", fontStyle: "italic", fontSize: 11, color: C.ink, lineHeight: 1.5, maxWidth: 330 }}>{ch.invitation_teaser}</Text>
            ) : null}

            <View style={{ width: 46, borderTopWidth: 0.75, borderTopColor: C.rust, marginTop: 16, marginBottom: 12 }} />

            {details.map((d) => (
              <View key={d.k} style={{ marginBottom: 7, alignItems: "center" }}>
                <Text style={[s.label, { marginBottom: 1 }]}>{d.k}</Text>
                <Text style={{ fontSize: 10, fontWeight: 700, color: C.green, maxWidth: 340 }}>{d.val}</Text>
              </View>
            ))}
            {v.c.invite_message ? (
              <Text style={{ fontFamily: "Serif", fontStyle: "italic", fontSize: 11, color: C.ink, marginTop: 8 }}>{v.c.invite_message}</Text>
            ) : null}
            {v.c.host_name ? <Text style={{ fontWeight: 700, color: C.green, marginTop: 6 }}>Love, {v.c.host_name}</Text> : null}
          </View>
        </View>
      </View>

      {hostNote ? (
        <View style={{ marginTop: 18 }}>
          <Kicker parts={["A note for the host"]} style={{ marginBottom: 4 }} />
          <Text style={s.small}>
            Cut out this invitation or send this page on its own. Save {g.name}&apos;s character booklet for a few days before the party, and
            keep the clues in their envelopes until the game begins.
          </Text>
        </View>
      ) : null}
    </Page>
  );
}

export function Invitations({ v, only }: { v: KitView; only?: string }) {
  const list = v.characters.filter((ch) => !only || ch.guest_id === only);
  return (
    <Document title={`${v.title}: Invitations`}>
      {list.map((ch) => (
        <InvitationPage key={ch.guest_id} v={v} ch={ch} hostNote={!only} />
      ))}
    </Document>
  );
}

function to12h(t: string) {
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return t;
  return `${h % 12 || 12}.${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "");
}

// ------------------------------------------------------------------
// Evidence pack, vote cards, accusation slips, name tags
// ------------------------------------------------------------------

function ClueCard({ id, title, content, tag = "Clue" }: { id: string; title: string; content: string; tag?: string }) {
  return (
    <View style={[s.cut, { flexDirection: "row", padding: 0, marginBottom: 12 }]} wrap={false}>
      <View style={{ width: 54, backgroundColor: C.beige, alignItems: "center", paddingTop: 14, paddingBottom: 12 }}>
        <Text style={[s.label, { fontSize: 6.5, marginBottom: 3 }]}>{tag}</Text>
        <Text style={{ fontFamily: "Display", fontSize: 17, color: C.green, lineHeight: 1 }}>{id}</Text>
      </View>
      <View style={{ flex: 1, paddingVertical: 13, paddingHorizontal: 14 }}>
        <Text style={[s.h3, { marginBottom: 4 }]}>{title}</Text>
        <Text style={{ fontFamily: "Serif", fontSize: 10.5, lineHeight: 1.5 }}>{content}</Text>
      </View>
    </View>
  );
}

export function EvidenceRoundPage({ v, round, doc = "Evidence", children }: { v: KitView; round: number; doc?: string; children?: React.ReactNode }) {
  const cards = v.engine.evidence.filter((x) => x.round === round);
  const word = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"][cards.length] ?? String(cards.length);
  return (
    <Page size="A4" style={s.page}>
      <Chrome v={v} crumbs={[`Round ${round}`, "Share with the table"]} doc={doc} />
      <Kicker parts={["Don't open until the host says"]} />
      <Text style={s.h1}>The Round {round} clues</Text>
      <Text style={[s.small, { marginBottom: 14 }]}>
        Cut along the dotted lines. Put all {word} cards in the Round {round} envelope.
      </Text>
      {cards.map((x) => (
        <ClueCard key={x.id} id={x.id} title={fill(v, x.title)} content={fill(v, x.content)} />
      ))}
      {children}
    </Page>
  );
}

function WriteLine({ label }: { label?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", marginTop: 14 }}>
      {label ? <Text style={[s.label, { color: C.greenSoft, marginRight: 8, fontSize: 7 }]}>{label}</Text> : null}
      <View style={{ flex: 1, borderBottomWidth: 0.6, borderBottomColor: C.dotted, marginBottom: 2 }} />
    </View>
  );
}

export function EvidencePack({ v }: { v: KitView }) {
  const e = v.engine;
  return (
    <Document title={`${v.title}: Evidence pack`}>
      {rounds(e).map((r) => (
        <EvidenceRoundPage key={r} v={v} round={r} />
      ))}

      {e.votes.map((vote) => (
        <Page key={vote.after_round} size="A4" style={s.page}>
          <Chrome v={v} crumbs={["Group vote", `After round ${vote.after_round}`]} doc="Evidence" />
          <Kicker parts={["Group vote", `After round ${vote.after_round}`]} />
          <Text style={[s.h1, { fontSize: 24 }]}>{vote.question}</Text>
          <Text style={[s.small, { marginBottom: 14 }]}>
            Cut along the dotted line. Seal each half in its own envelope, marked A or B. The host opens only the winner.
          </Text>
          {vote.options.map((o) => (
            <View key={o.id} style={[s.cut, { padding: 16, marginBottom: 16 }]} wrap={false}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10, marginBottom: 4 }}>
                <Text style={{ fontFamily: "Display", fontSize: 20, color: C.green, lineHeight: 1.1 }}>Envelope {o.id}</Text>
                <Text style={[s.label, { flex: 1, color: C.greenSoft }]}>{o.label}</Text>
              </View>
              <ReadAloud>{fill(v, o.scene)}</ReadAloud>
              <View style={{ marginTop: 6 }}>
                <Text style={[s.label, { marginBottom: 3 }]}>Bonus clue</Text>
                <Text style={[s.h3, { marginBottom: 3 }]}>{fill(v, o.bonus_evidence.title)}</Text>
                <Text style={{ fontFamily: "Serif", fontSize: 10.5, lineHeight: 1.5 }}>{fill(v, o.bonus_evidence.content)}</Text>
              </View>
            </View>
          ))}
        </Page>
      ))}

      <Page size="A4" style={s.page}>
        <Chrome v={v} crumbs={["Accusation slips", "One per guest"]} doc="Evidence" />
        <Kicker parts={["One per guest", "Cut out"]} />
        <Text style={[s.h1, { marginBottom: 14 }]}>Accusation slips</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
          {v.characters.map((ch) => (
            <View key={ch.guest_id} style={[s.cut, { width: "48.6%", paddingVertical: 12, paddingHorizontal: 14 }]} wrap={false}>
              <Text style={{ fontFamily: "Display", fontSize: 16, color: C.green, lineHeight: 1.15 }}>J&apos;accuse!</Text>
              <Text style={[s.label, { fontSize: 6.5, marginTop: 1 }]}>From {ch.character_name}</Text>
              <WriteLine label="The killer is" />
              <WriteLine label="Because" />
              <WriteLine />
            </View>
          ))}
        </View>
      </Page>

      <Page size="A4" style={s.page}>
        <Chrome v={v} crumbs={["Name tags", "Cut out and pin on"]} doc="Evidence" />
        <Kicker parts={["Cut out and pin on"]} />
        <Text style={[s.h1, { marginBottom: 14 }]}>Name tags</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
          {v.characters.map((ch) => (
            <View key={ch.guest_id} style={[s.cut, { width: "48.6%", height: 86, flexDirection: "row", alignItems: "center", padding: 12 }]} wrap={false}>
              <Photo v={v} guestId={ch.guest_id} size={60} />
              <View style={{ flex: 1, paddingLeft: 12 }}>
                <Text style={[s.label, { fontSize: 6.5, marginBottom: 3 }]}>Hello, my name is</Text>
                <Text style={{ fontFamily: "Display", fontSize: 15, color: C.green, lineHeight: 1.15 }}>{ch.character_name}</Text>
              </View>
            </View>
          ))}
        </View>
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

export function NewspaperPage({ v, doc = "Newspaper" }: { v: KitView; doc?: string }) {
  const n = v.shared.newspaper;
  const seen = [...v.characters]
    .sort((a, b) => Number(!v.engine.core_roles.some((r) => r.id === a.role_id)) - Number(!v.engine.core_roles.some((r) => r.id === b.role_id)))
    .slice(0, 8);
  return (
    <Page size="A4" style={s.page}>
      <Chrome v={v} crumbs={["Special edition", "Share with the table"]} doc={doc} />
      <Text style={{ fontFamily: "Display", fontSize: 32, textAlign: "center", color: C.green, lineHeight: 1.1 }}>{n.masthead}</Text>
      <View style={{ borderTopWidth: 1.4, borderTopColor: C.green, marginTop: 8 }} />
      <View style={{ borderTopWidth: 0.5, borderTopColor: C.green, marginTop: 1.5 }} />
      <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, fontFamily: "Mono", fontSize: 6.8, letterSpacing: 0.5, textTransform: "uppercase", color: C.green }}>
        <Text>{v.c.party_date ? formatDate(v.c.party_date).replace(/^\w+ /, "") : "Special edition"}</Text>
        <Text>{n.weather}</Text>
        <Text>Price   /   one alibi</Text>
      </View>
      <View style={{ borderTopWidth: 0.5, borderTopColor: C.green, marginBottom: 14 }} />

      <Text style={{ fontFamily: "Display", fontSize: 24, color: C.green, lineHeight: 1.12, marginBottom: 12 }}>{n.headline}</Text>

      <View style={{ flexDirection: "row", gap: 16 }}>
        <View style={{ flex: 3 }}>
          <Text style={{ fontFamily: "Serif", fontSize: 10.5, lineHeight: 1.55 }}>{n.lead_story}</Text>
        </View>
        <View style={{ flex: 2, borderLeftWidth: 0.5, borderLeftColor: C.ruleSoft, paddingLeft: 14 }}>
          <Text style={[s.h3, { marginBottom: 6 }]}>Overheard</Text>
          {n.gossip_items.map((gi, i) => (
            <Text key={i} style={{ fontFamily: "Serif", fontSize: 9.5, lineHeight: 1.45, marginBottom: 8 }}>
              {gi}
            </Text>
          ))}
        </View>
      </View>

      <Rule space={14} />
      <Text style={[s.h3, { marginBottom: 10 }]}>Seen at the scene</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 12 }}>
        {seen.map((ch) => (
          <View key={ch.guest_id} style={{ width: "50%", flexDirection: "row", alignItems: "center", gap: 10 }} wrap={false}>
            <Photo v={v} guestId={ch.guest_id} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: 700, fontSize: 9.5, color: C.ink }}>{ch.character_name}</Text>
              <Text style={{ fontSize: 8.5, color: C.muted }}>{plainRole(v, ch.role_id).replace(/^The /, "")}</Text>
            </View>
          </View>
        ))}
      </View>
    </Page>
  );
}
