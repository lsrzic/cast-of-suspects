import Image from "next/image";
import Link from "next/link";
import { FAQ, KIT_PIECES, PRICING, STEPS, getStories } from "./content";

/* OPTION 4 — QUIET LUXE
   Calm, high-end editorial minimalism. Fonts: Instrument Serif (display), Inter (body).
   Palette: bone #f6f3ee, ink #121212, oxblood #6b1e23, stone #c9c2b6 */

const serif = { fontFamily: "var(--font-instrument-serif), Georgia, serif" };
const sans = { fontFamily: "var(--font-inter), system-ui, sans-serif" };

export default function QuietLuxe() {
  const stories = getStories();
  return (
    <div style={sans} className="bg-[#f6f3ee] text-[#121212]">
      {/* Nav */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 lg:px-10">
        <span style={serif} className="text-2xl">Cast of Suspects</span>
        <div className="hidden items-center gap-10 text-[13px] tracking-[0.08em] text-[#121212]/70 md:flex">
          <a href="#ql-stories">Stories</a>
          <a href="#ql-how">Process</a>
          <a href="#ql-price">Pricing</a>
          <a href="#ql-stories" className="border-b border-[#121212] pb-0.5 text-[#121212]">Begin</a>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pt-10 pb-24 lg:px-10 lg:pt-16">
        <p className="text-[12px] tracking-[0.3em] text-[#6b1e23] uppercase">Murder mystery evenings · Aotearoa</p>
        <h1 style={serif} className="mt-6 max-w-5xl text-6xl leading-[1] tracking-[-0.02em] sm:text-8xl lg:text-[8.5rem]">
          An evening written <em className="text-[#6b1e23]">entirely</em> about your guests.
        </h1>
        <div className="mt-12 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <p className="max-w-md text-lg leading-relaxed text-[#121212]/70">
            Personalised murder mystery kits for six to sixteen. Their names, their faces, their secrets, delivered as a printable kit within minutes.
          </p>
          <div className="flex items-center gap-8">
            <a href="#ql-stories" className="bg-[#121212] px-8 py-4 text-sm tracking-[0.1em] text-[#f6f3ee] uppercase transition hover:bg-[#6b1e23]">
              Choose a story
            </a>
            <a href="/sample/sample-kit.pdf" className="text-sm tracking-[0.1em] uppercase underline underline-offset-8">View sample</a>
          </div>
        </div>
        <div className="relative mt-16 aspect-[21/9] overflow-hidden">
          <Image src="/images/dinner-party.jpg" alt="Guests around a candlelit dinner table with character booklets and sealed envelopes" fill sizes="100vw" className="object-cover" preload />
        </div>
        <div className="mt-4 flex justify-between text-[12px] tracking-[0.08em] text-[#121212]/55">
          <span>From {PRICING.standardLabel}</span>
          <span>Delivered in minutes · Printed at home</span>
        </div>
      </section>

      {/* Stories */}
      <section id="ql-stories" className="border-t border-[#c9c2b6] py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
            <p className="text-[12px] tracking-[0.3em] text-[#6b1e23] uppercase">The collection</p>
            <h2 style={serif} className="text-5xl leading-tight sm:text-6xl">Four stories, set in places you already know.</h2>
          </div>
          <div className="mt-16 grid gap-x-10 gap-y-20 md:grid-cols-2">
            {stories.map((s, i) => (
              <Link key={s.id} href={`/stories/${s.id}`} className={`group block ${i % 2 === 1 ? "md:mt-24" : ""}`}>
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image src={s.image} alt={s.alt} fill sizes="(max-width:768px) 100vw, 45vw" className="object-cover transition duration-[1200ms] group-hover:scale-[1.03]" />
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-6 border-b border-[#c9c2b6] pb-5">
                  <h3 style={serif} className="text-4xl">{s.title}</h3>
                  <span className="shrink-0 text-[12px] tracking-[0.1em] text-[#121212]/55">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-4 max-w-md leading-relaxed text-[#121212]/70">{s.tagline}</p>
                <p className="mt-4 text-[12px] tracking-[0.12em] text-[#121212]/55 uppercase">{s.eyebrow} · {s.guests}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How */}
      <section id="ql-how" className="bg-[#121212] py-28 text-[#f6f3ee]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-[12px] tracking-[0.3em] text-[#c9a5a8] uppercase">Process</p>
          <div className="mt-12 grid gap-16 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="border-t border-white/20 pt-8">
                <p style={serif} className="text-6xl italic text-white/40">{s.n}</p>
                <h3 style={serif} className="mt-6 text-3xl">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-white/60">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kit */}
      <section className="py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[1.2fr_1fr] lg:px-10">
          <div className="relative aspect-[5/4] overflow-hidden">
            <Image src="/images/kit-flatlay.jpg" alt="The printed kit laid out on a walnut table" fill sizes="(max-width:1024px) 100vw, 55vw" className="object-cover" />
          </div>
          <div>
            <p className="text-[12px] tracking-[0.3em] text-[#6b1e23] uppercase">In every kit</p>
            <h2 style={serif} className="mt-4 text-5xl leading-tight">Everything for the table.</h2>
            <dl className="mt-10 divide-y divide-[#c9c2b6] border-y border-[#c9c2b6]">
              {KIT_PIECES.map((k) => (
                <div key={k.title} className="grid grid-cols-[1fr_1.4fr] gap-6 py-4 text-sm">
                  <dt className="font-medium">{k.title}</dt>
                  <dd className="text-[#121212]/60">{k.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="ql-price" className="border-t border-[#c9c2b6] py-28">
        <div className="mx-auto max-w-5xl px-6 text-center lg:px-10">
          <h2 style={serif} className="text-5xl sm:text-6xl">One payment per evening.</h2>
          <div className="mt-16 grid divide-y divide-[#c9c2b6] border-y border-[#c9c2b6] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            {[
              { g: "Six to ten guests", p: PRICING.standardLabel },
              { g: "Eleven to sixteen guests", p: PRICING.largeLabel },
            ].map((x) => (
              <div key={x.g} className="px-8 py-12">
                <p className="text-[12px] tracking-[0.2em] text-[#121212]/55 uppercase">{x.g}</p>
                <p style={serif} className="mt-4 text-7xl">{x.p}</p>
                <a href="#ql-stories" className="mt-8 inline-block border-b border-[#121212] pb-1 text-sm tracking-[0.1em] uppercase">Select</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-28">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[1fr_2fr] lg:px-10">
          <h2 style={serif} className="text-5xl">Questions</h2>
          <div className="divide-y divide-[#c9c2b6] border-y border-[#c9c2b6]">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-6">
                <summary className="flex cursor-pointer list-none justify-between gap-6 text-lg">
                  {f.q}
                  <span className="text-[#6b1e23] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-xl leading-relaxed text-[#121212]/60">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#c9c2b6] py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-6 text-[12px] tracking-[0.1em] text-[#121212]/55 lg:px-10">
          <span style={serif} className="text-xl tracking-normal text-[#121212]">Cast of Suspects</span>
          <span>Aotearoa New Zealand</span>
        </div>
      </footer>
    </div>
  );
}
