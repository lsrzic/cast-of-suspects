import React from "react";
import { Circle, Document, G, Image, Line, Page, Path, Svg, Text, View } from "@react-pdf/renderer";
import { C, PAD_X, s } from "./theme";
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

// ------------------------------------------------------------------
// Shared pieces
// ------------------------------------------------------------------

/** A single pōhutukawa flower: a spray of red stamens with kōwhai tips. */
function Flower({ x, y, r, seed = 1, stamens = 26 }: { x: number; y: number; r: number; seed?: number; stamens?: number }) {
  const parts = [];
  for (let i = 0; i < stamens; i++) {
    const a = ((-15 + (210 * i) / (stamens - 1)) * Math.PI) / 180;
    const len = r * (0.72 + 0.28 * Math.abs(Math.sin(i * 1.7 + seed)));
    const ex = x + len * Math.cos(a);
    const ey = y - len * Math.sin(a);
    parts.push(<Line key={`l${i}`} x1={x} y1={y} x2={ex} y2={ey} stroke={C.red} strokeWidth={r * 0.045} />);
    parts.push(<Circle key={`c${i}`} cx={ex} cy={ey} r={r * 0.055} fill={C.goldLight} />);
  }
  return <G>{parts}</G>;
}

function Leaf({ x, y, len, angle, fill: colour }: { x: number; y: number; len: number; angle: number; fill: string }) {
  const w = len * 0.22;
  return (
    <G transform={`translate(${x}, ${y}) rotate(${angle})`}>
      <Path d={`M0,0 C${len * 0.3},${-w} ${len * 0.75},${-w} ${len},0 C${len * 0.75},${w} ${len * 0.3},${w} 0,0 Z`} fill={colour} />
    </G>
  );
}

/** A small pōhutukawa sprig, the same motif as the website's blossom branches. */
export function Sprig({ size, opacity = 1, flip = false }: { size: number; opacity?: number; flip?: boolean }) {
  return (
    <Svg viewBox="0 0 120 100" width={size} height={(size * 100) / 120} style={{ opacity }}>
      <G transform={flip ? "translate(120, 0) scale(-1, 1)" : undefined}>
        <Path d="M112,96 C92,82 76,74 58,62 M76,74 C74,64 78,54 84,46" stroke="#6b4a33" strokeWidth={2} fill="none" />
        <Leaf x={100} y={88} len={26} angle={200} fill="#2f6a43" />
        <Leaf x={92} y={82} len={22} angle={235} fill="#9fae93" />
        <Leaf x={70} y={70} len={24} angle={160} fill="#2f6a43" />
        <Leaf x={80} y={60} len={20} angle={250} fill="#9fae93" />
        <Flower x={56} y={62} r={30} seed={1} />
        <Flower x={84} y={46} r={20} seed={3} stamens={20} />
      </G>
    </Svg>
  );
}

function Bullets({ items, dot = C.gold }: { items: string[]; dot?: string }) {
  return (
    <View>
      {items.map((t, i) => (
        <View key={i} style={s.bullet} wrap={false}>
          <View style={[s.bulletDot, { backgroundColor: dot }]} />
          <Text style={s.bulletText}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

function Checklist({ items }: { items: string[] }) {
  return (
    <View>
      {items.map((t, i) => (
        <View key={i} style={{ flexDirection: "row", marginBottom: 5 }} wrap={false}>
          <View style={{ width: 8.5, height: 8.5, borderWidth: 0.9, borderColor: C.green, borderRadius: 1.5, marginTop: 2.5, marginRight: 10 }} />
          <Text style={{ flex: 1 }}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

function ReadAloud({ children, label = "Read aloud" }: { children: React.ReactNode; label?: string }) {
  return (
    <View style={s.readAloud}>
      <Text style={[s.label, { marginBottom: 4 }]}>{label}</Text>
      <Text style={s.readAloudText}>{children}</Text>
    </View>
  );
}

/** Small running header and footer on every A4 page. */
function Chrome({ v, doc }: { v: KitView; doc: string }) {
  return (
    <>
      <View style={s.header} fixed>
        <Text style={s.headerBrand}>WHODUNNIT? · The Great Kiwi Murder Mystery</Text>
        <Text style={s.headerDoc}>{doc}</Text>
      </View>
      <View style={s.footer} fixed>
        <Text>{v.title}</Text>
        <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
      </View>
    </>
  );
}

function SectionTitle({ kicker, title, colour, keep = true }: { kicker?: string; title: string; colour?: string; keep?: boolean }) {
  return (
    <View wrap={false} minPresenceAhead={keep ? 80 : undefined}>
      {kicker ? <Text style={[s.kicker, { marginBottom: 3 }, colour ? { color: colour } : {}]}>{kicker}</Text> : null}
      <Text style={[s.h2, { marginTop: kicker ? 0 : 18 }]}>{title}</Text>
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

function Photo({ v, guestId, size, round = false, ring }: { v: KitView; guestId: string; size: number; round?: boolean; ring?: string }) {
  const data = v.photos[guestId];
  const radius = round ? size / 2 : Math.max(4, size * 0.06);
  const frame = ring ? { borderWidth: Math.max(1.5, size * 0.025), borderColor: ring } : {};
  if (!data) {
    const g = v.guests.find((x) => x.id === guestId);
    return (
      <View style={[{ width: size, height: size, backgroundColor: C.green, borderRadius: radius, justifyContent: "center", alignItems: "center" }, frame]}>
        <Text style={{ fontFamily: "Display", fontSize: size / 2.7, color: C.goldLight, lineHeight: 1 }}>{initialsOf(g?.name ?? "?")}</Text>
      </View>
    );
  }
  // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt
  const img = <Image src={{ data, format: "jpg" }} style={{ width: size, height: size, objectFit: "cover", borderRadius: radius }} />;
  if (!ring) return img;
  const bw = Math.max(1.5, size * 0.025);
  return <View style={{ width: size + bw * 2, height: size + bw * 2, borderRadius: radius + bw, backgroundColor: ring, padding: bw }}>{img}</View>;
}

// ------------------------------------------------------------------
// Host guide
// ------------------------------------------------------------------

export function HostGuide({ v }: { v: KitView }) {
  const e = v.engine;
  const castRows = v.characters
    .map((ch) => ({ ch, g: v.guests.find((g) => g.id === ch.guest_id)! }))
    .sort((a, b) => Number(!!e.optional_roles.find((o) => o.id === a.ch.role_id)) - Number(!!e.optional_roles.find((o) => o.id === b.ch.role_id)));
  const hours = `${e.duration_minutes[0] / 60}–${e.duration_minutes[1] / 60} hours`;

  const running: { when: string; what: string }[] = [
    { when: "15 min", what: "Arrivals and drinks. Hand out name tags and the newspaper." },
    { when: "5 min", what: "Opening. Read the opening scene aloud." },
    ...rounds(e).map((r) => ({
      when: "20–25 min",
      what: `Round ${r}. Read the round scene, everyone reads their Round ${r} section and mingles, then hand out the Round ${r} evidence.${
        e.votes.find((x) => x.after_round === r) ? " Then hold the group vote." : ""
      }`,
    })),
    { when: "10 min", what: "Accusations. Everyone fills in a slip." },
    { when: "10 min", what: "The reveal. Read the solution, then the killer reads their confession." },
  ];

  return (
    <Document title={`${v.title}: Host Guide`}>
      {/* Planning */}
      <Page size="A4" style={s.page}>
        <Chrome v={v} doc="Host guide" />
        <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
          <View style={{ flex: 1, paddingTop: 6 }}>
            <Text style={[s.kicker, { color: C.redText }]}>Host guide · for your eyes only</Text>
            <Text style={[s.h1, { fontSize: 34 }]}>{v.title}</Text>
            <Text style={[s.lede, s.italic]}>{v.shared.title_line}</Text>
          </View>
          <Sprig size={110} />
        </View>

        <View style={{ flexDirection: "row", marginTop: 10, marginBottom: 4, borderTopWidth: 0.75, borderBottomWidth: 0.75, borderColor: C.line }}>
          {[
            { k: "Guests", val: String(v.characters.length) },
            { k: "Running time", val: hours },
            { k: "Rounds", val: String(rounds(e).length) },
            { k: "Dress code", val: v.c.dress_code },
          ].map((x, i) => (
            <View key={x.k} style={{ flex: i === 3 ? 2.2 : 1, paddingVertical: 9, paddingLeft: i ? 12 : 0, borderLeftWidth: i ? 0.75 : 0, borderLeftColor: C.line }}>
              <Text style={[s.label, { marginBottom: 2 }]}>{x.k}</Text>
              <Text style={{ fontSize: i === 3 ? 9.5 : 11, fontWeight: 500, lineHeight: 1.35 }}>{x.val}</Text>
            </View>
          ))}
        </View>

        <SectionTitle title="Before the party" />
        <Checklist
          items={[
            "About a week before: send each guest their invitation (in the invitations file) so they can plan costumes.",
            "A few days before: give each guest their own character booklet. Ask them not to read anyone else's.",
            "Print the evidence pack and cut out the cards. Put each round's cards in an envelope marked with the round number.",
            "Put the two cards for each group vote in envelopes marked A and B.",
            "Print the newspaper and leave copies around as people arrive.",
            "Print the accusation slips and name tags.",
            "Seal the last section of this guide (the solution) in an envelope, or just don't read ahead!",
          ]}
        />

        <View wrap={false}>
          <SectionTitle title="Who's who" keep={false} />
          <Text style={[s.small, { marginBottom: 6 }]}>For your eyes only. Guests only know their own role.</Text>
          <View style={{ flexDirection: "row", paddingVertical: 5, paddingHorizontal: 8, backgroundColor: C.green, borderTopLeftRadius: 4, borderTopRightRadius: 4 }}>
            {["Guest", "Character", "Role"].map((h, i) => (
              <Text key={h} style={[s.label, { color: C.paper, width: ["28%", "38%", "34%"][i] }]}>
                {h}
              </Text>
            ))}
          </View>
          {castRows.map(({ ch, g }, i) => (
            <View key={ch.guest_id} style={{ flexDirection: "row", paddingVertical: 4, paddingHorizontal: 8, backgroundColor: i % 2 ? C.paperSoft : C.card, borderBottomWidth: 0.5, borderBottomColor: C.lineSoft }}>
              <Text style={{ width: "28%" }}>{g.name}</Text>
              <Text style={{ width: "38%", fontWeight: 700, color: C.green }}>{ch.character_name}</Text>
              <Text style={{ width: "34%", color: C.muted }}>{plainRole(v, ch.role_id)}</Text>
            </View>
          ))}
        </View>
      </Page>

      {/* Script */}
      <Page size="A4" style={s.page}>
        <Chrome v={v} doc="Host guide · the script" />
        <Text style={s.kicker}>The script</Text>
        <Text style={s.h1}>Running the game</Text>
        <Text style={s.lede}>Everything you read out, in order. The shaded boxes are read aloud; the rest is just for you.</Text>

        <SectionTitle title={`On the night · about ${hours}`} />
        <View>
          {running.map((r, i) => (
            <View key={i} style={{ flexDirection: "row", paddingVertical: 5, borderBottomWidth: i < running.length - 1 ? 0.5 : 0, borderBottomColor: C.lineSoft }} wrap={false}>
              <Text style={{ width: 72, fontWeight: 700, color: C.green, fontSize: 9.5 }}>{r.when}</Text>
              <Text style={{ flex: 1 }}>{r.what}</Text>
            </View>
          ))}
        </View>

        <SectionTitle title={v.c.host_plays_detective ? "You, the detective" : "You, the narrator"} />
        <ReadAloud>{v.shared.detective_intro}</ReadAloud>

        <SectionTitle title="The opening" />
        <ReadAloud>{v.shared.opening_scene}</ReadAloud>

        {rounds(e).map((r) => {
          const scene = v.shared.round_scenes.find((x) => x.round === r)?.scene ?? "";
          const vote = e.votes.find((x) => x.after_round === r);
          const voteIntro = v.shared.vote_intros.find((x) => x.after_round === r)?.intro;
          return (
            <View key={r}>
              <SectionTitle kicker={`Round ${r} of ${rounds(e).length}`} title={`Round ${r}`} />
              <ReadAloud>{scene}</ReadAloud>
              <View style={{ marginTop: 6, marginBottom: 4 }} wrap={false}>
                <Text style={[s.label, { marginBottom: 5 }]}>Then hand out the Round {r} evidence</Text>
                {e.evidence
                  .filter((x) => x.round === r)
                  .map((x) => (
                    <View key={x.id} style={{ flexDirection: "row", marginBottom: 3 }}>
                      <Text style={{ width: 28, fontWeight: 700, color: C.green }}>{x.id}</Text>
                      <Text style={{ flex: 1 }}>{fill(v, x.title)}</Text>
                    </View>
                  ))}
              </View>
              {vote ? (
                <View style={[s.card, { marginTop: 10, borderColor: C.gold, backgroundColor: C.card }]} wrap={false}>
                  <Text style={[s.label, { marginBottom: 3 }]}>Group vote</Text>
                  <Text style={{ fontFamily: "Display", fontSize: 14.5, color: C.green, lineHeight: 1.25, marginBottom: 6 }}>{vote.question}</Text>
                  {voteIntro ? <ReadAloud>{voteIntro}</ReadAloud> : null}
                  <View style={{ flexDirection: "row", gap: 8, marginVertical: 6 }}>
                    {vote.options.map((o) => (
                      <View key={o.id} style={{ flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: C.paperSoft, borderRadius: 4, padding: 8 }}>
                        <Text style={{ fontFamily: "Display", fontSize: 18, color: C.gold, width: 20, lineHeight: 1 }}>{o.id}</Text>
                        <Text style={{ flex: 1, fontWeight: 500 }}>{o.label}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={s.small}>
                    Read out the options and take a show of hands. Open only the winning envelope and read its scene and card aloud. If
                    it&apos;s a tie, you choose. Either choice keeps the mystery solvable, and the other envelope stays sealed.
                  </Text>
                </View>
              ) : null}
            </View>
          );
        })}

        <SectionTitle title="Accusations" />
        <Text style={s.p}>Hand everyone an accusation slip. Give them a few minutes to write down who they think did it and why, then collect the slips and read a few out before the reveal.</Text>
      </Page>

      {/* Solution */}
      <Page size="A4" style={s.page}>
        <Chrome v={v} doc="Host guide · the solution" />
        {(() => {
          const killer = v.characters.find((ch) => ch.role_id === e.killer_role)!;
          const g = v.guests.find((x) => x.id === killer.guest_id)!;
          return (
            <View>
              <View style={{ borderWidth: 0.9, borderStyle: "dashed", borderColor: C.red, borderRadius: 4, paddingVertical: 6, paddingHorizontal: 10, marginBottom: 16, flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={[s.label, { color: C.redText }]}>Solution · don&apos;t read until the end</Text>
                <Text style={[s.label, { color: C.redText }]}>Fold here and seal</Text>
              </View>
              <Text style={s.kicker}>Whodunnit</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 10 }}>
                <Photo v={v} guestId={g.id} size={74} round ring={C.red} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.h1, { marginBottom: 2 }]}>{killer.character_name}</Text>
                  <Text style={s.muted}>
                    Played by {g.name} · {plainRole(v, e.killer_role)}
                  </Text>
                </View>
              </View>
              <Text style={[s.label, { marginTop: 6, marginBottom: 3 }]}>The motive</Text>
              <Text style={[s.p, { fontSize: 11.5 }]}>{fill(v, e.solution.motive)}</Text>

              <SectionTitle title="How the clues prove it" />
              {e.solution.reasoning.map((r, i) => (
                <View key={i} style={{ flexDirection: "row", marginBottom: 5 }} wrap={false}>
                  <Text style={{ width: 20, fontFamily: "Display", fontSize: 12, color: C.gold, lineHeight: 1.3 }}>{i + 1}</Text>
                  <Text style={{ flex: 1 }}>{fill(v, r)}</Text>
                </View>
              ))}

              <SectionTitle title="What really happened" />
              <View style={{ borderLeftWidth: 1, borderLeftColor: C.line, marginLeft: 3, paddingLeft: 14 }}>
                {e.timeline.map((t, i) => (
                  <View key={i} style={{ flexDirection: "row", marginBottom: 4 }} wrap={false}>
                    <View style={{ position: "absolute", left: -17.5, top: 4.5, width: 6, height: 6, borderRadius: 3, backgroundColor: C.gold }} />
                    <Text style={{ width: 58, fontWeight: 700, color: C.green }}>{to12h(t.time)}</Text>
                    <Text style={{ flex: 1 }}>{fill(v, t.event)}</Text>
                  </View>
                ))}
              </View>

              <View minPresenceAhead={140}>
                <SectionTitle title="The confession" />
                <Text style={[s.p, s.muted]}>Ask {g.name} to stand up and read this aloud.</Text>
                <ReadAloud label={`${killer.character_name} reads`}>{v.shared.killer_confession}</ReadAloud>
              </View>
              <View wrap={false}>
                <SectionTitle title="To finish" />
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

function FactRow({ label, children, last }: { label: string; children: React.ReactNode; last?: boolean }) {
  return (
    <View style={{ flexDirection: "row", paddingVertical: 7, borderBottomWidth: last ? 0 : 0.5, borderBottomColor: C.lineSoft }} wrap={false}>
      <Text style={[s.label, { width: 96, paddingTop: 2 }]}>{label}</Text>
      <Text style={{ flex: 1 }}>{children}</Text>
    </View>
  );
}

function RoundSection({ label, colour, items }: { label: string; colour: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <View style={{ marginTop: 6 }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colour, marginRight: 6 }} />
        <Text style={[s.label, { color: colour }]}>{label}</Text>
      </View>
      <View style={{ paddingLeft: 12 }}>
        <Bullets items={items} dot="#cdbf9c" />
      </View>
    </View>
  );
}

export function BookletPages({ v, ch }: { v: KitView; ch: CharacterContent }) {
  const g = v.guests.find((x) => x.id === ch.guest_id)!;
  const isKiller = ch.role_id === v.engine.killer_role;
  const facts = [
    { label: `You and ${v.engine.victim.short}`, text: ch.relationship_to_victim },
    { label: "What to wear", text: ch.costume_tip },
    ...(ch.in_joke_moment ? [{ label: "Your moment", text: ch.in_joke_moment }] : []),
  ];
  return (
    <Page size="A4" style={s.page}>
      <Chrome v={v} doc={`Character booklet · for ${g.name} only`} />

      <View style={{ backgroundColor: C.paperDeep, borderRadius: 8, padding: 18, flexDirection: "row", gap: 18, alignItems: "center", overflow: "hidden" }}>
        <View style={{ position: "absolute", right: -10, top: -6 }}>
          <Sprig size={110} opacity={0.55} />
        </View>
        <Photo v={v} guestId={g.id} size={104} ring={C.card} />
        <View style={{ flex: 1, paddingRight: 50 }}>
          <Text style={[s.kicker, { marginBottom: 4 }]}>{g.name}, you are playing</Text>
          <Text style={[s.h1, { marginBottom: 4 }]}>{ch.character_name}</Text>
          {ch.tagline ? <Text style={[s.italic, { color: C.green, fontSize: 11.5, marginBottom: 6 }]}>{ch.tagline}</Text> : null}
          <View style={{ flexDirection: "row" }}>
            <Text style={{ fontSize: 8.5, fontWeight: 700, color: C.green, borderWidth: 0.75, borderColor: C.green, borderRadius: 8, paddingTop: 2.5, paddingBottom: 1.5, paddingHorizontal: 8 }}>
              {plainRole(v, ch.role_id)}
            </Text>
          </View>
        </View>
      </View>

      <Text style={[s.small, { textAlign: "center", marginTop: 8 }]}>This booklet is yours alone. Don&apos;t show it to anyone.</Text>

      {isKiller ? (
        <View style={[s.secret, { marginTop: 10 }]}>
          <Text style={{ fontFamily: "Display", fontSize: 16, color: C.paper, lineHeight: 1.2, marginBottom: 2 }}>You are the killer.</Text>
          <Text style={{ color: "#d9e2dc" }}>Keep it secret until the very end. Lie, deflect and have fun.</Text>
        </View>
      ) : null}

      <SectionTitle title="Who you are" />
      <Text style={[s.p, { fontSize: 11 }]}>{ch.intro}</Text>

      <View style={{ borderTopWidth: 0.75, borderBottomWidth: 0.75, borderColor: C.line, marginTop: 4, marginBottom: 6 }}>
        {facts.map((f, i) => (
          <FactRow key={f.label} label={f.label} last={i === facts.length - 1}>
            {f.text}
          </FactRow>
        ))}
      </View>

      {[...ch.rounds]
        .sort((a, b) => a.round - b.round)
        .map((r, i) => (
          <View key={r.round} wrap={false}>
            {i === 0 ? <SectionTitle title="Your rounds" keep={false} /> : null}
          <View style={[s.card, { paddingTop: 11 }]}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", borderBottomWidth: 0.5, borderBottomColor: C.lineSoft, paddingBottom: 5, marginBottom: 2 }}>
              <Text style={{ fontFamily: "Display", fontSize: 15, color: C.green, lineHeight: 1.2 }}>Round {r.round}</Text>
              <Text style={s.small}>Read when the host starts Round {r.round}</Text>
            </View>
            <RoundSection label="Share" colour={C.green} items={r.reveal} />
            <RoundSection label="Keep secret" colour={C.redText} items={r.hide} />
            <RoundSection label="Ask around" colour={C.goldText} items={r.ask} />
          </View>
          </View>
        ))}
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
  const details = [
    v.c.party_date ? { k: "When", val: `${formatDate(v.c.party_date)}${v.c.party_time ? `, ${v.c.party_time}` : ""}` } : null,
    v.c.party_address ? { k: "Where", val: v.c.party_address } : null,
    { k: "Dress code", val: v.c.dress_code },
  ].filter(Boolean) as { k: string; val: string }[];

  return (
    <Page size="A5" style={{ backgroundColor: C.greenDark, color: C.paper, fontFamily: "Sans", fontSize: 10, lineHeight: 1.45, paddingVertical: 40, paddingHorizontal: 42, textAlign: "center" }}>
      {/* frame and blossoms */}
      <View fixed style={{ position: "absolute", top: 14, left: 14, right: 14, bottom: 14, borderWidth: 0.75, borderColor: C.gold, borderRadius: 2 }} />
      <View fixed style={{ position: "absolute", top: 18, left: 18, right: 18, bottom: 18, borderWidth: 0.4, borderColor: "#3d6650", borderRadius: 1 }} />
      <View fixed style={{ position: "absolute", top: 4, right: 0 }}>
        <Sprig size={120} opacity={0.85} />
      </View>
      <View fixed style={{ position: "absolute", bottom: 2, left: 0, transform: "rotate(180deg)" }}>
        <Sprig size={92} opacity={0.4} />
      </View>

      <View style={{ flexGrow: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={[s.kicker, { color: C.goldLight, marginBottom: 8 }]}>You&apos;re invited to a murder</Text>
        <Text style={{ fontFamily: "Display", fontSize: 30, color: C.paper, lineHeight: 1.1, marginBottom: 14 }}>{v.title}</Text>

        <Photo v={v} guestId={g.id} size={104} round ring={C.goldLight} />

        <Text style={{ fontSize: 10.5, color: "#cfdcd4", marginTop: 12 }}>{g.name}, you&apos;ll be playing</Text>
        <Text style={{ fontFamily: "Display", fontSize: 22, color: C.goldLight, lineHeight: 1.2, marginBottom: 8 }}>{ch.character_name}</Text>
        {ch.invitation_teaser ? (
          <Text style={{ fontFamily: "Serif", fontSize: 10.5, color: "#e8eee9", lineHeight: 1.5, maxWidth: 290 }}>{ch.invitation_teaser}</Text>
        ) : null}

        <View style={{ width: 40, borderTopWidth: 0.75, borderTopColor: C.gold, marginVertical: 12 }} />

        {details.map((d) => (
          <View key={d.k} style={{ marginBottom: 6, alignItems: "center" }}>
            <Text style={[s.label, { color: C.goldLight, marginBottom: 1 }]}>{d.k}</Text>
            <Text style={{ fontSize: 10, color: C.paper, maxWidth: 300 }}>{d.val}</Text>
          </View>
        ))}
        {v.c.invite_message ? <Text style={{ marginTop: 6, fontStyle: "italic", color: "#e8eee9" }}>{v.c.invite_message}</Text> : null}
        {v.c.host_name ? <Text style={{ marginTop: 6, fontFamily: "Display", fontSize: 13, color: C.paper }}>From {v.c.host_name}</Text> : null}
      </View>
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

function CutNote({ children }: { children: React.ReactNode }) {
  return <Text style={[s.small, { marginBottom: 14 }]}>{children}</Text>;
}

function EvidenceCard({ id, title, content, tag = "Evidence" }: { id: string; title: string; content: string; tag?: string }) {
  return (
    <View style={[s.cut, { flexDirection: "row", padding: 0 }]} wrap={false}>
      <View style={{ width: 62, backgroundColor: C.paperSoft, borderRightWidth: 0.75, borderRightColor: C.lineSoft, alignItems: "center", justifyContent: "center", paddingVertical: 12 }}>
        <Text style={[s.label, { fontSize: 6, marginBottom: 2 }]}>{tag}</Text>
        <Text style={{ fontFamily: "Display", fontSize: 22, color: C.green, lineHeight: 1 }}>{id}</Text>
      </View>
      <View style={{ flex: 1, paddingVertical: 12, paddingHorizontal: 14 }}>
        <Text style={{ fontWeight: 700, fontSize: 11.5, color: C.green, marginBottom: 3, lineHeight: 1.3 }}>{title}</Text>
        <Text style={{ fontFamily: "Serif", fontSize: 10.5, lineHeight: 1.5 }}>{content}</Text>
      </View>
    </View>
  );
}

export function EvidenceRoundPage({ v, round }: { v: KitView; round: number }) {
  return (
    <Page size="A4" style={s.page}>
      <Chrome v={v} doc={`Evidence · Round ${round}`} />
      <Text style={s.kicker}>Don&apos;t open until the host says</Text>
      <Text style={s.h1}>Round {round} evidence</Text>
      <CutNote>Cut out each card along the dashed line and keep them together in an envelope marked “Round {round}”.</CutNote>
      {v.engine.evidence
        .filter((x) => x.round === round)
        .map((x) => (
          <EvidenceCard key={x.id} id={x.id} title={fill(v, x.title)} content={fill(v, x.content)} />
        ))}
    </Page>
  );
}

function WriteLine({ label }: { label?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", marginTop: 13 }}>
      {label ? <Text style={{ fontSize: 9, color: C.muted, marginRight: 6 }}>{label}</Text> : null}
      <View style={{ flex: 1, borderBottomWidth: 0.6, borderBottomColor: "#bfb190", marginBottom: 2 }} />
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
          <Chrome v={v} doc={`Group vote · after Round ${vote.after_round}`} />
          <Text style={s.kicker}>Group vote after Round {vote.after_round}</Text>
          <Text style={[s.h2, { marginTop: 0, fontSize: 20 }]}>{vote.question}</Text>
          <CutNote>Cut along the dashed line. Seal each half in its own envelope, marked A or B. The host opens only the winner.</CutNote>
          {vote.options.map((o) => (
            <View key={o.id} style={[s.cut, { padding: 16, marginBottom: 18 }]} wrap={false}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
                <Text style={{ fontFamily: "Display", fontSize: 24, color: C.green, lineHeight: 1.1 }}>Envelope {o.id}</Text>
                <Text style={{ fontSize: 10.5, color: C.muted, flex: 1 }}>{o.label}</Text>
              </View>
              <ReadAloud>{fill(v, o.scene)}</ReadAloud>
              <View style={{ marginTop: 8, borderTopWidth: 0.5, borderTopColor: C.lineSoft, paddingTop: 8 }}>
                <Text style={[s.label, { marginBottom: 3 }]}>Bonus evidence</Text>
                <Text style={{ fontWeight: 700, color: C.green, marginBottom: 2 }}>{fill(v, o.bonus_evidence.title)}</Text>
                <Text style={{ fontFamily: "Serif", fontSize: 10.5, lineHeight: 1.5 }}>{fill(v, o.bonus_evidence.content)}</Text>
              </View>
            </View>
          ))}
        </Page>
      ))}

      <Page size="A4" style={s.page}>
        <Chrome v={v} doc="Accusation slips" />
        <Text style={s.kicker}>One per guest · cut out</Text>
        <Text style={[s.h1, { marginBottom: 14 }]}>Accusation slips</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
          {v.characters.map((ch) => (
            <View key={ch.guest_id} style={[s.cut, { width: "48.5%", paddingVertical: 12 }]} wrap={false}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
                <Text style={{ fontFamily: "Display", fontSize: 17, color: C.green, lineHeight: 1.15 }}>J&apos;accuse!</Text>
                <Text style={{ fontSize: 8, color: C.muted }}>from {ch.character_name}</Text>
              </View>
              <WriteLine label="The killer is" />
              <WriteLine label="Because" />
              <WriteLine />
            </View>
          ))}
        </View>
      </Page>

      <Page size="A4" style={s.page}>
        <Chrome v={v} doc="Name tags" />
        <Text style={s.kicker}>Cut out and pin on</Text>
        <Text style={[s.h1, { marginBottom: 14 }]}>Name tags</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
          {v.characters.map((ch) => (
            <View
              key={ch.guest_id}
              style={{ width: "48.5%", height: 92, marginBottom: 10, borderWidth: 0.75, borderColor: C.line, borderRadius: 6, backgroundColor: C.card, flexDirection: "row", alignItems: "center", overflow: "hidden" }}
              wrap={false}
            >
              <View style={{ width: 5, alignSelf: "stretch", backgroundColor: C.red }} />
              <View style={{ paddingHorizontal: 12 }}>
                <Photo v={v} guestId={ch.guest_id} size={58} round />
              </View>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={[s.label, { fontSize: 6.5, marginBottom: 2 }]}>Hello, my name is</Text>
                <Text style={{ fontFamily: "Display", fontSize: 16, color: C.green, lineHeight: 1.15 }}>{ch.character_name}</Text>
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

export function NewspaperPage({ v }: { v: KitView }) {
  const n = v.shared.newspaper;
  const featured = v.characters.filter((ch) => v.engine.core_roles.some((r) => r.id === ch.role_id)).slice(0, 6);
  const newsprint = "#f5f0e4";
  return (
    <Page size="A4" style={{ backgroundColor: newsprint, fontFamily: "Serif", fontSize: 10.5, color: C.ink, lineHeight: 1.5, paddingVertical: 40, paddingHorizontal: PAD_X - 6 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
        <Text style={{ fontFamily: "Sans", fontWeight: 700, fontSize: 7, letterSpacing: 1.6, color: C.redText }}>SPECIAL EDITION</Text>
        <Text style={{ fontFamily: "Sans", fontSize: 7, letterSpacing: 1.2, color: C.muted }}>EST. THIS MORNING</Text>
      </View>
      <Text style={{ fontFamily: "Display", fontSize: 46, textAlign: "center", color: C.ink, lineHeight: 1.1 }}>{n.masthead}</Text>
      <View style={{ borderTopWidth: 2, borderTopColor: C.ink, marginTop: 6 }} />
      <View style={{ borderTopWidth: 0.5, borderTopColor: C.ink, marginTop: 1.5 }} />
      <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, fontFamily: "Sans", fontSize: 8, letterSpacing: 0.3 }}>
        <Text>{v.c.party_date ? formatDate(v.c.party_date) : "Special edition"}</Text>
        <Text>{n.weather}</Text>
        <Text>Price: one alibi</Text>
      </View>
      <View style={{ borderTopWidth: 0.5, borderTopColor: C.ink, marginBottom: 14 }} />

      <Text style={{ fontFamily: "Display", fontSize: 32, lineHeight: 1.08, marginBottom: 12 }}>{n.headline}</Text>

      <View style={{ flexDirection: "row", gap: 16 }}>
        <View style={{ flex: 3 }}>
          <Text style={{ textAlign: "justify" }}>{n.lead_story}</Text>
          <View style={{ borderTopWidth: 0.5, borderTopColor: C.ink, marginTop: 14, paddingTop: 6 }}>
            <Text style={{ fontFamily: "Display", fontSize: 15, marginBottom: 8 }}>Pictured at the scene</Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9 }}>
            {featured.map((ch) => (
              <View key={ch.guest_id} style={{ width: 84 }}>
                <View style={{ borderWidth: 0.5, borderColor: C.ink, padding: 2, backgroundColor: "#fff" }}>
                  <Photo v={v} guestId={ch.guest_id} size={78} />
                </View>
                <Text style={{ fontFamily: "Sans", fontSize: 7.5, fontStyle: "italic", marginTop: 3, lineHeight: 1.3 }}>{ch.character_name}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={{ flex: 2, borderLeftWidth: 0.5, borderLeftColor: C.ink, paddingLeft: 12 }}>
          <Text style={{ fontFamily: "Display", fontSize: 17, marginBottom: 2 }}>Overheard</Text>
          <Text style={{ fontFamily: "Sans", fontSize: 7, letterSpacing: 1.2, color: C.muted, marginBottom: 8 }}>LOCAL WHISPERS</Text>
          {n.gossip_items.map((gi, i) => (
            <View key={i} style={{ paddingBottom: 7, marginBottom: 7, borderBottomWidth: i < n.gossip_items.length - 1 ? 0.4 : 0, borderBottomColor: "#bdb39c" }}>
              <Text style={{ fontSize: 9.5, lineHeight: 1.45 }}>{gi}</Text>
            </View>
          ))}
        </View>
      </View>
    </Page>
  );
}
