import Image from "next/image";
import Link from "next/link";
import { FAQ, FEATURES, KIT_PIECES, PRICING, STEPS, getStories } from "./content";

/* OPTION 2 — FRONT PAGE
   The site as a local broadsheet newspaper. Fonts: Playfair Display (headlines), Libre Franklin (body & labels).
   Palette: newsprint #f3efe4, ink #111111, masthead red #a4161a, rule grey #d8d1bf */

const serif = { fontFamily: "var(--font-playfair), Georgia, serif" };
const sans = { fontFamily: "var(--font-franklin), Arial, sans-serif" };

export default function FrontPage() {
  const stories = getStories();
  const [lead, ...rest] = stories;
  return (
    <div style={sans} className="bg-[#f3efe4] text-[#111]">
      <div className="mx-auto max-w-6xl px-5">
        {/* Top strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111] py-2 text-[11px] font-semibold tracking-[0.14em] uppercase">
          <span>Monday 14 December 2026</span>
          <span className="hidden sm:inline">Aotearoa&apos;s favourite whodunnit weekly</span>
          <span>Price: from {PRICING.standardLabel}</span>
        </div>

        {/* Masthead */}
        <header className="border-b-4 border-double border-[#111] py-6 text-center">
          <h1 style={serif} className="text-5xl font-black tracking-tight sm:text-7xl lg:text-8xl">
            The Suspect Gazette
          </h1>
          <p style={serif} className="mt-2 text-base italic">Cast of Suspects · Personalised murder mystery party kits, written about your guests</p>
        </header>
        <nav className="flex flex-wrap justify-center gap-x-8 gap-y-2 border-b border-[#111] py-2.5 text-xs font-bold tracking-[0.18em] uppercase">
          <a href="#fp-stories">Stories</a>
          <a href="#fp-how">How it works</a>
          <a href="#fp-kit">The kit</a>
          <a href="#fp-price">Classifieds &amp; prices</a>
          <a href="#fp-stories" className="text-[#a4161a]">Create your game →</a>
        </nav>

        {/* Lead story */}
        <section className="grid gap-8 border-b border-[#111] py-10 lg:grid-cols-[2fr_1fr]">
          <article>
            <p className="text-xs font-bold tracking-[0.2em] text-[#a4161a] uppercase">Breaking news</p>
            <h2 style={serif} className="mt-3 text-5xl leading-[1.02] font-black sm:text-6xl">
              Local family discovers one of them is a murderer
            </h2>
            <p style={serif} className="mt-4 text-xl italic text-[#333]">
              Dinner party suspects &ldquo;all had a motive,&rdquo; says host. Guests&apos; real names, faces and in-jokes found throughout the evidence.
            </p>
            <div className="relative mt-6 aspect-[16/9] overflow-hidden">
              <Image src="/images/dinner-party.jpg" alt="Friends laughing around a candlelit dinner table holding character booklets" fill sizes="(max-width:1024px) 100vw, 66vw" className="object-cover grayscale-[0.4]" preload />
            </div>
            <p className="mt-2 text-xs text-[#555] italic">Pictured: suspects at last Saturday&apos;s dinner. All deny involvement.</p>
            <div className="mt-6 gap-8 text-[15px] leading-relaxed sm:columns-2">
              <p>
                <span style={serif} className="float-left mr-2 text-6xl leading-[0.8] font-black">A</span>
                Kiwi murder mystery written around your real guests is the talk of the town this week. Hosts pick one of four local stories, tell Cast of Suspects about everyone coming, and receive a printable kit within minutes.
              </p>
              <p className="mt-4">
                Every guest gets a character booklet starring their own photo and secrets. Twice during the night the table votes on where to search next, and the case always stays solvable. &ldquo;Better than a box off the shelf,&rdquo; one aunty was overheard saying.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#fp-stories" className="bg-[#111] px-6 py-3 text-sm font-bold tracking-[0.12em] text-[#f3efe4] uppercase">Choose a story</a>
              <a href="/sample/sample-kit.pdf" className="border border-[#111] px-6 py-3 text-sm font-bold tracking-[0.12em] uppercase">Free sample edition (PDF)</a>
            </div>
          </article>

          <aside className="space-y-6 lg:border-l lg:border-[#111] lg:pl-8">
            <div className="border-b border-[#d8d1bf] pb-6">
              <p className="text-xs font-bold tracking-[0.2em] text-[#a4161a] uppercase">Exclusive</p>
              <div className="mt-3 flex gap-4">
                <div className="relative h-24 w-20 shrink-0">
                  <Image src="/images/portrait-aunty-sue.jpg" alt="Aunty Sue" fill sizes="80px" className="object-cover grayscale" />
                </div>
                <div>
                  <h3 style={serif} className="text-xl leading-tight font-bold">Aunty Sue &ldquo;nowhere near the boatshed,&rdquo; she insists</h3>
                  <p className="mt-1 text-sm text-[#444]">Rose grower denies feud over pōhutukawa.</p>
                </div>
              </div>
            </div>
            <div className="border-b border-[#d8d1bf] pb-6">
              <p className="text-xs font-bold tracking-[0.2em] uppercase">In brief</p>
              <ul className="mt-3 space-y-3 text-sm">
                {FEATURES.map((f) => (
                  <li key={f.title}>
                    <strong style={serif} className="text-base">{f.title}.</strong> {f.text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-2 border-[#111] p-4 text-center">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase">Weather</p>
              <p style={serif} className="mt-1 text-lg font-bold">Stormy with a chance of betrayal</p>
            </div>
          </aside>
        </section>

        {/* Stories */}
        <section id="fp-stories" className="border-b border-[#111] py-10">
          <h2 style={serif} className="border-b border-[#111] pb-2 text-3xl font-black">Pick your story: this week&apos;s headlines</h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <Link href={`/stories/${lead.id}`} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image src={lead.image} alt={lead.alt} fill sizes="(max-width:1024px) 100vw, 58vw" className="object-cover transition group-hover:scale-[1.02]" />
              </div>
              <p className="mt-3 text-xs font-bold tracking-[0.18em] text-[#a4161a] uppercase">{lead.eyebrow} · {lead.guests}</p>
              <h3 style={serif} className="mt-1 text-4xl leading-tight font-black group-hover:underline">{lead.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed">{lead.tagline}</p>
            </Link>
            <div className="divide-y divide-[#d8d1bf]">
              {rest.map((s) => (
                <Link key={s.id} href={`/stories/${s.id}`} className="group grid grid-cols-[1fr_7rem] gap-4 py-5 first:pt-0">
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.18em] text-[#a4161a] uppercase">{s.eyebrow}</p>
                    <h3 style={serif} className="mt-1 text-2xl leading-tight font-bold group-hover:underline">{s.title}</h3>
                    <p className="mt-1 line-clamp-3 text-sm text-[#444]">{s.tagline}</p>
                  </div>
                  <div className="relative aspect-square overflow-hidden">
                    <Image src={s.image} alt={s.alt} fill sizes="112px" className="object-cover" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How + kit */}
        <section className="grid gap-10 border-b border-[#111] py-10 lg:grid-cols-3">
          <div id="fp-how" className="lg:col-span-1">
            <h2 style={serif} className="border-b border-[#111] pb-2 text-3xl font-black">How it works</h2>
            <ol className="mt-5 space-y-5">
              {STEPS.map((s) => (
                <li key={s.n}>
                  <p style={serif} className="text-xl font-bold">
                    <span className="text-[#a4161a]">{s.n}.</span> {s.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#333]">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div id="fp-kit" className="lg:col-span-2 lg:border-l lg:border-[#111] lg:pl-10">
            <h2 style={serif} className="border-b border-[#111] pb-2 text-3xl font-black">Inside every edition</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-[1fr_1fr]">
              <div className="relative aspect-[4/3]">
                <Image src="/images/kit-flatlay.jpg" alt="Printed kit on a table" fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover grayscale-[0.3]" />
              </div>
              <ul className="space-y-3 text-sm">
                {KIT_PIECES.map((k) => (
                  <li key={k.title} className="border-b border-dotted border-[#999] pb-2">
                    <strong>{k.title}</strong> — {k.detail}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Classifieds pricing + FAQ */}
        <section id="fp-price" className="grid gap-10 py-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 style={serif} className="border-b border-[#111] pb-2 text-3xl font-black">Classifieds</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                { t: "WANTED: 6 to 10 suspects", p: PRICING.standardLabel, d: "For cosy dinner. Must bring alibi. Six main roles plus optional guests." },
                { t: "WANTED: 11 to 16 suspects", p: PRICING.largeLabel, d: "Big family do. Christmas, birthdays, reunions. Everyone gets a role." },
              ].map((c) => (
                <div key={c.t} className="border border-[#111] p-5">
                  <p className="text-xs font-black tracking-[0.12em]">{c.t}</p>
                  <p className="mt-2 text-sm text-[#333]">{c.d}</p>
                  <p style={serif} className="mt-3 text-4xl font-black">{c.p}</p>
                  <a href="#fp-stories" className="mt-3 inline-block text-sm font-bold text-[#a4161a] underline">Reply to this ad</a>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 style={serif} className="border-b border-[#111] pb-2 text-3xl font-black">Letters to the editor</h2>
            <div className="mt-5 space-y-5">
              {FAQ.map((f) => (
                <div key={f.q}>
                  <p style={serif} className="font-bold italic">&ldquo;{f.q}&rdquo;</p>
                  <p className="mt-1 text-sm text-[#333]">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <footer className="bg-[#111] py-8 text-[#f3efe4]">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-5 text-xs tracking-[0.14em] uppercase">
          <span style={serif} className="text-lg normal-case tracking-normal">The Suspect Gazette</span>
          <span>Printed in Aotearoa New Zealand · All suspects fictional, mostly</span>
        </div>
      </footer>
    </div>
  );
}
