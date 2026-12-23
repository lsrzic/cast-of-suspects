// In-browser preview of the WHODUNNIT? site.
// Pages are the real server-rendered HTML, the order form is the real component,
// casting uses the real rules. Payment and AI writing are simulated.
import { createRoot } from "react-dom/client";
import { useEffect, useLayoutEffect, useState } from "react";
import captured from "./captured.json";
import OrderForm from "../src/components/OrderForm";
import { getEngine, defaultCustomisation, resolveEngine, applyCustomisation, priceForOrder, ENGINES } from "../src/lib/engines";
import { castRoles } from "../src/lib/casting";
import type { Customisation, Engine, GuestInput } from "../src/lib/types";
import { writeKit, roleTitle, to12h } from "./writer";

type Order = {
  id: string;
  engine: Engine;
  c: Customisation;
  guests: GuestInput[];
  email: string;
  photos: Record<string, string>;
  seen?: boolean;
  kit?: ReturnType<typeof writeKit> & { assignments: Record<string, string> };
};
type Route =
  | { name: "page"; path: string; anchor?: string }
  | { name: "create"; id: string }
  | { name: "sample" }
  | { name: "pay"; order: Order }
  | { name: "kit"; order: Order }
  | { name: "doc"; order: Order; doc: DocId; guest?: string };
type DocId = "host" | "invites" | "booklets" | "evidence" | "news";

const pages = (captured as { pages: Record<string, string> }).pages;
let navigate: (r: Route) => void = () => {};
const orders = new Map<string, Order>();

function routeFromHref(href: string): Route | null {
  if (href.startsWith("#")) return null;
  if (href.endsWith(".pdf")) return { name: "sample" };
  if (!href.startsWith("/")) return null;
  const [path, anchor] = href.split("#");
  const m = path.match(/^\/stories\/([^/]+)\/create$/);
  if (m) return { name: "create", id: m[1] };
  if (pages[path || "/"]) return { name: "page", path: path || "/", anchor };
  return null;
}

// Links inside the captured HTML go through the preview's router.
document.addEventListener("click", (ev) => {
  const a = (ev.target as HTMLElement).closest("a");
  if (!a) return;
  const href = a.getAttribute("href") ?? "";
  if (href.startsWith("#")) {
    ev.preventDefault();
    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
    return;
  }
  const r = routeFromHref(href);
  if (r) {
    ev.preventDefault();
    navigate(r);
  } else if (href.startsWith("/")) {
    ev.preventDefault();
  }
});

// The order form posts to /api/orders: answer it here instead of a server.
const realFetch = window.fetch.bind(window);
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!url.endsWith("/api/orders")) return realFetch(input, init);
  const fd = init?.body as FormData;
  const p = JSON.parse(String(fd.get("order")));
  const base = getEngine(p.story_id)!;
  const c: Customisation = { ...defaultCustomisation(base), ...p.customisation };
  const engine = resolveEngine(base, c);
  const guests: GuestInput[] = p.guests.map((g: GuestInput & { partner_guest_id?: string }) => ({ ...g, partner_guest_id: g.partner_guest_id || undefined }));
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  let assignments: Record<string, string>;
  try {
    assignments = castRoles(engine, guests, c, String(Date.now())).assignments;
  } catch (e) {
    return json(400, { error: e instanceof Error ? e.message : "Couldn't cast this group." });
  }
  const photos: Record<string, string> = {};
  for (const g of guests) {
    const f = fd.get(`photo_${g.id}`);
    if (f instanceof Blob) photos[g.id] = URL.createObjectURL(f);
  }
  const order: Order = { id: `p${Date.now()}`, engine, c, guests, email: p.email, photos };
  order.kit = { ...writeKit(engine, guests, assignments, c.venue_name), assignments };
  orders.set(order.id, order);
  return json(200, { url: `#order-${order.id}` });
};
// OrderForm sends the browser to data.url: pick that up.
window.addEventListener("hashchange", () => {
  const m = location.hash.match(/^#order-(.+)$/);
  if (m && orders.has(m[1])) {
    history.replaceState(null, "", location.pathname + location.search);
    navigate({ name: "pay", order: orders.get(m[1])! });
  }
});

function Html({ html, anchor }: { html: string; anchor?: string }) {
  useLayoutEffect(() => {
    if (anchor) document.getElementById(anchor)?.scrollIntoView();
  }, [html, anchor]);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

function Sample() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <p className="text-xs font-bold tracking-widest text-gold uppercase">Free sample</p>
      <h1 className="mt-1 font-display text-4xl text-plum">The free sample kit</h1>
      <p className="mt-4 text-muted">On the real site this opens as a PDF. Here are its pages.</p>
      <div className="mt-8 space-y-6">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <img key={n} src={`img/s-${n}.jpg`} alt={`Sample page ${n}`} className="w-full rounded-lg border border-line bg-white shadow-sm" />
        ))}
      </div>
    </div>
  );
}

function Create({ id }: { id: string }) {
  const e = getEngine(id)!;
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <p className="text-xs font-bold tracking-widest text-gold uppercase">Personalise</p>
      <h1 className="mt-1 font-display text-4xl text-plum">{e.title}</h1>
      <OrderForm storyId={e.id} storyTitle={e.title} min={e.players.min} max={e.players.max} customisable={e.customisable} defaults={defaultCustomisation(e)} otherStoryTitles={ENGINES.filter((x) => x.id !== e.id).map((x) => x.title)} />
    </div>
  );
}

function Pay({ order }: { order: Order }) {
  const price = priceForOrder(false) / 100;
  const [busy, setBusy] = useState(false);
  return (
    <div className="mx-auto max-w-md px-5 py-14">
      <div className="rounded-lg border border-line bg-white p-6 shadow-sm">
        <p className="text-sm text-muted">WHODUNNIT?</p>
        <p className="mt-1 font-display text-4xl text-plum">NZ${price}.00</p>
        <p className="mt-1 text-sm">{getEngine(order.engine.id)!.title} · {order.guests.length} guests</p>
        <div className="mt-6 rounded-md bg-paper p-4 text-sm">
          <strong>Preview:</strong> on the real site this is Stripe&apos;s secure checkout, where the customer pays by card, Apple Pay or Google Pay. No payment is taken here.
        </div>
        <button
          type="button"
          className="btn mt-6 w-full"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            setTimeout(() => navigate({ name: "kit", order }), 700);
          }}
        >
          {busy ? "Processing..." : `Pay NZ$${price} (preview)`}
        </button>
      </div>
    </div>
  );
}

const DOCS: { id: DocId; label: string }[] = [
  { id: "host", label: "Host guide (keep it secret!)" },
  { id: "invites", label: "Invitations, all guests" },
  { id: "booklets", label: "Character booklets, all guests" },
  { id: "evidence", label: "Evidence, vote cards, accusation slips and name tags" },
  { id: "news", label: "Newspaper front page" },
];

function Kit({ order }: { order: Order }) {
  const [ready, setReady] = useState(!!order.seen);
  const [pct, setPct] = useState(5);
  useEffect(() => {
    if (order.seen) return;
    const t = setInterval(() => setPct((p) => Math.min(100, p + 9)), 300);
    const d = setTimeout(() => {
      order.seen = true;
      setReady(true);
    }, 3600);
    return () => {
      clearInterval(t);
      clearTimeout(d);
    };
  }, [order]);
  const title = applyCustomisation(order.engine.title_template, order.c);
  if (!ready)
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <p className="text-xs font-bold tracking-widest text-gold uppercase">Thank you!</p>
        <h1 className="mt-1 font-display text-4xl text-plum">We&apos;re writing {title}</h1>
        <p className="mt-4">
          Each of your {order.guests.length} guests is getting their own character. On the real site this takes 5 to 10 minutes and the kit is emailed to{" "}
          <strong>{order.email}</strong>. The preview skips the wait.
        </p>
        <div className="mt-8 h-2 w-full overflow-hidden rounded bg-line">
          <div className="h-full rounded bg-plum" style={{ width: `${pct}%`, transition: "width .3s" }} />
        </div>
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <p className="text-xs font-bold tracking-widest text-gold uppercase">Your kit is ready</p>
      <h1 className="mt-1 font-display text-4xl text-plum">{title}</h1>
      <p className="mt-4">
        Start with the <strong>host guide</strong>: it explains what to send your guests and when. Don&apos;t read the solution at the back until the night!
      </p>
      <ul className="mt-8 divide-y divide-line rounded-lg border border-line bg-white">
        {DOCS.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-4 p-4">
            <span>{d.label}</span>
            <button type="button" className="btn px-4 py-2 text-sm" onClick={() => navigate({ name: "doc", order, doc: d.id })}>
              Open
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted">
        On the real site each of these is a print-ready PDF, plus a zip of each guest&apos;s own invitation and booklet to forward. In this preview the wording is
        simple stand-in text built from your answers; the real kit is written in full by the AI writer, like the free sample.
      </p>
    </div>
  );
}

function Photo({ order, guestId, size }: { order: Order; guestId: string; size: number }) {
  const g = order.guests.find((x) => x.id === guestId)!;
  const url = order.photos[guestId];
  const initials = g.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return url ? (
    <img src={url} alt={g.name} className="k-photo" style={{ width: size, height: size }} />
  ) : (
    <div className="k-photo k-initials" style={{ width: size, height: size, fontSize: size / 2.6 }}>
      {initials}
    </div>
  );
}

function Doc({ order, doc }: { order: Order; doc: DocId }) {
  const { engine: e, c, guests, kit } = order;
  const { characters, shared, fill } = kit!;
  const title = applyCustomisation(e.title_template, c);
  const when = c.party_date ? new Date(c.party_date + "T12:00:00").toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  const rounds = [...new Set(e.evidence.map((x) => x.round))].sort();
  const gName = (id: string) => guests.find((g) => g.id === id)!.name;
  const killer = characters.find((ch) => ch.role_id === e.killer_role)!;
  const back = (
    <button type="button" className="btn-ghost mb-6 px-4 py-2 text-sm" onClick={() => navigate({ name: "kit", order })}>
      ← Back to your kit
    </button>
  );

  if (doc === "invites")
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        {back}
        {characters.map((ch) => (
          <div key={ch.guest_id} className="k-invite">
            <p className="k-kicker">You are invited to a murder</p>
            <h2 className="k-h1" style={{ color: "#fbf7ef" }}>{title}</h2>
            <Photo order={order} guestId={ch.guest_id} size={110} />
            <p style={{ marginTop: 12 }}>{gName(ch.guest_id)}, you will be playing</p>
            <p className="k-name">{ch.character_name}</p>
            <p>{ch.invitation_teaser}</p>
            <hr />
            <p>When: {when} {c.party_time}</p>
            {c.party_address && <p>Where: {c.party_address}</p>}
            <p>Dress code: {c.dress_code}</p>
            {c.invite_message && <p><em>{c.invite_message}</em></p>}
            {c.host_name && <p>From {c.host_name}</p>}
          </div>
        ))}
      </div>
    );

  if (doc === "booklets")
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        {back}
        {characters.map((ch) => (
          <div key={ch.guest_id} className="k-page">
            <p className="k-kicker">Character booklet for {gName(ch.guest_id)} · don&apos;t show anyone</p>
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <Photo order={order} guestId={ch.guest_id} size={96} />
              <div>
                <h2 className="k-h1">{ch.character_name}</h2>
                <p className="k-tag">{ch.tagline}</p>
                <p className="k-muted">{roleTitle(e, ch.role_id)}</p>
              </div>
            </div>
            {ch.role_id === e.killer_role && (
              <div className="k-secret">
                <strong>You are the killer.</strong> Keep it secret until the very end. {fill(e.core_roles.find((r) => r.id === e.killer_role)?.killer_guidance ?? "")}
              </div>
            )}
            <h3 className="k-h3">Who you are</h3>
            <p>{ch.intro}</p>
            <p><strong>What to wear:</strong> {ch.costume_tip}</p>
            {ch.in_joke_moment && <p><strong>Your moment:</strong> {ch.in_joke_moment}</p>}
            {ch.rounds.map((r) => (
              <div key={r.round} className="k-card">
                <h3 className="k-h3" style={{ marginTop: 0 }}>Round {r.round}</h3>
                {r.reveal.length > 0 && (<><strong>Share:</strong><ul>{r.reveal.map((x, i) => <li key={i}>{x}</li>)}</ul></>)}
                {r.hide.length > 0 && (<><strong>Keep secret:</strong><ul>{r.hide.map((x, i) => <li key={i}>{x}</li>)}</ul></>)}
                {r.ask.length > 0 && (<><strong>Ask around:</strong><ul>{r.ask.map((x, i) => <li key={i}>{x}</li>)}</ul></>)}
              </div>
            ))}
          </div>
        ))}
      </div>
    );

  if (doc === "evidence")
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        {back}
        {rounds.map((r) => (
          <div key={r} className="k-page">
            <p className="k-kicker">Evidence · Round {r} · don&apos;t open until the host says</p>
            {e.evidence.filter((x) => x.round === r).map((x) => (
              <div key={x.id} className="k-card k-dashed">
                <p className="k-kicker" style={{ marginBottom: 2 }}>Evidence {x.id}</p>
                <h3 className="k-h3" style={{ marginTop: 0 }}>{fill(x.title)}</h3>
                <p className="k-serif">{fill(x.content)}</p>
              </div>
            ))}
            {e.votes.filter((v) => v.after_round === r).map((v) => (
              <div key={v.after_round} className="k-card" style={{ background: "#fbf7ef" }}>
                <p className="k-kicker">Group vote</p>
                <h3 className="k-h3" style={{ marginTop: 0 }}>{fill(v.question)}</h3>
                {v.options.map((o) => (
                  <details key={o.id} className="k-envelope">
                    <summary>Envelope {o.id}: {fill(o.label)}</summary>
                    <p><em>{fill(o.scene)}</em></p>
                    <p><strong>{fill(o.bonus_evidence.title)}:</strong> {fill(o.bonus_evidence.content)}</p>
                  </details>
                ))}
              </div>
            ))}
          </div>
        ))}
        <div className="k-page">
          <p className="k-kicker">Accusation slip</p>
          <p>The killer is: ____________________</p>
          <p>Because: ____________________________________</p>
          <p className="k-kicker" style={{ marginTop: 24 }}>Name tags</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {characters.map((ch) => (
              <div key={ch.guest_id} className="k-tagcard">
                <strong>{ch.character_name}</strong>
                <span>{roleTitle(e, ch.role_id)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  if (doc === "news")
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        {back}
        <div className="k-page k-news">
          <h2 className="k-mast">{shared.newspaper.masthead}</h2>
          <div className="k-dateline"><span>{when || "Special edition"}</span><span>{shared.newspaper.weather}</span><span>Price: one alibi</span></div>
          <h3 className="k-headline">{shared.newspaper.headline}</h3>
          <div className="k-cols">
            <div>
              <p>{shared.newspaper.lead_story}</p>
              <h4 className="k-h3">Pictured at the scene</h4>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {characters.filter((ch) => e.core_roles.some((r) => r.id === ch.role_id)).map((ch) => (
                  <div key={ch.guest_id} style={{ width: 90 }}>
                    <Photo order={order} guestId={ch.guest_id} size={90} />
                    <small>{ch.character_name}</small>
                  </div>
                ))}
              </div>
            </div>
            <div className="k-gossip">
              <h4 className="k-h3">Overheard</h4>
              {shared.newspaper.gossip_items.map((x, i) => <p key={i}>{x}</p>)}
            </div>
          </div>
        </div>
      </div>
    );

  // host guide
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      {back}
      <div className="k-page">
        <p className="k-kicker">Host guide · keep this secret</p>
        <h2 className="k-h1">{title}</h2>
        <p className="k-tag">{shared.title_line}</p>
        <h3 className="k-h3">Before the party</h3>
        <ul>
          <li>About a week before: send each guest their invitation so they can plan costumes.</li>
          <li>Dress code: {c.dress_code}.</li>
          <li>A few days before: give each guest their character booklet. Ask them not to read anyone else&apos;s.</li>
          <li>Print the evidence pack and cut out the cards. Put each round&apos;s cards in an envelope.</li>
          <li>Put the vote cards for each vote in two envelopes marked A and B.</li>
        </ul>
        <h3 className="k-h3">Running order (about 2 to 2.5 hours)</h3>
        <ul>
          <li>Arrivals and drinks (15 min): hand out name tags and the newspaper.</li>
          <li>Opening (5 min): read the opening scene aloud.</li>
          {rounds.map((r) => <li key={r}>Round {r} (20 to 25 min): everyone reads their Round {r} section and mingles, then hand out the Round {r} evidence.{e.votes.some((v) => v.after_round === r) ? " Then hold the group vote." : ""}</li>)}
          <li>Accusations (10 min): everyone fills in a slip.</li>
          <li>The reveal (10 min): read the solution, then the killer reads their confession.</li>
        </ul>
        <h3 className="k-h3">Who&apos;s who</h3>
        <table className="k-table"><tbody>
          {characters.map((ch) => <tr key={ch.guest_id}><td>{gName(ch.guest_id)}</td><td><strong>{ch.character_name}</strong></td><td>{roleTitle(e, ch.role_id)}</td></tr>)}
        </tbody></table>
        <h3 className="k-h3">Opening scene (read aloud)</h3>
        <p className="k-read">{fill(shared.opening_scene)}</p>
        <details className="k-envelope" style={{ marginTop: 24 }}>
          <summary>The solution (tap only at the end of the night)</summary>
          <p><strong>The killer:</strong> {killer.character_name} ({gName(killer.guest_id)}), {roleTitle(e, e.killer_role)}</p>
          <p><strong>Time of death:</strong> {to12h(e.victim.time_of_death)}. {fill(e.victim.cause)}.</p>
          <p><strong>Why:</strong> {fill(e.solution.motive)}</p>
          <ul>{e.solution.reasoning.map((x, i) => <li key={i}>{fill(x)}</li>)}</ul>
          <p className="k-read">{shared.killer_confession}</p>
        </details>
      </div>
    </div>
  );
}

function App() {
  const [route, setRoute] = useState<Route>({ name: "page", path: "/" });
  useEffect(() => {
    navigate = (r) => {
      setRoute(r);
      if (!(r.name === "page" && r.anchor)) window.scrollTo(0, 0);
    };
  }, []);
  const c = captured as { header: string; footer: string };
  return (
    <>
      <div className="preview-bar">
        Preview of the WHODUNNIT? website. Try ordering a kit: no real payment is taken, and the AI writing is simulated.
      </div>
      <div dangerouslySetInnerHTML={{ __html: c.header }} />
      <main className="flex-1">
        {route.name === "page" && <Html key={route.path} html={pages[route.path]} anchor={route.anchor} />}
        {route.name === "create" && <Create key={route.id} id={route.id} />}
        {route.name === "sample" && <Sample />}
        {route.name === "pay" && <Pay order={route.order} />}
        {route.name === "kit" && <Kit order={route.order} />}
        {route.name === "doc" && <Doc order={route.order} doc={route.doc} />}
      </main>
      <div dangerouslySetInnerHTML={{ __html: c.footer }} />
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
