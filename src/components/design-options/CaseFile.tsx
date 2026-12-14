import Image from "next/image";
import Link from "next/link";
import { FAQ, KIT_PIECES, PRICING, STEPS, getStories } from "./content";

/* OPTION 1 — CASE FILE
   Film-noir detective dossier. Fonts: Special Elite (typewriter), Oswald (condensed headings), Courier Prime (body).
   Palette: noir black #141414, manila #e9dcb8, evidence red #c1121f, paper #f7f3ea */

const type = { fontFamily: "var(--font-special-elite), monospace" };
const head = { fontFamily: "var(--font-oswald), sans-serif" };
const body = { fontFamily: "var(--font-courier-prime), monospace" };

function Stamp({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      style={head}
      className={`inline-block rotate-[-8deg] border-[3px] border-[#c1121f] px-3 py-1 text-sm font-bold tracking-[0.2em] text-[#c1121f] uppercase opacity-90 ${className}`}
    >
      {children}
    </span>
  );
}

export default function CaseFile() {
  const stories = getStories();
  return (
    <div style={body} className="bg-[#141414] text-[#f7f3ea]">
      {/* Nav */}
      <nav className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span style={type} className="text-xl tracking-wide">
            CAST OF SUSPECTS<span className="text-[#c1121f]">_</span>
          </span>
          <div style={head} className="hidden items-center gap-7 text-sm tracking-[0.18em] text-white/70 uppercase md:flex">
            <a href="#cf-stories">Cases</a>
            <a href="#cf-how">Procedure</a>
            <a href="#cf-price">Fees</a>
            <a href="#cf-stories" className="bg-[#c1121f] px-4 py-2 text-white">Open a case</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-25">
          <Image src="/images/dinner-party.jpg" alt="" fill sizes="100vw" className="object-cover grayscale" preload />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/90 to-[#141414]/40" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div>
            <p style={type} className="text-sm text-[#c1121f]">CASE NO. NZ-2026-0614 · AOTEAROA</p>
            <h1 style={head} className="mt-5 text-6xl leading-[0.95] font-bold tracking-tight uppercase sm:text-7xl">
              Someone at your table <span className="text-[#c1121f]">did it.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-white/80">
              A Kiwi murder mystery written around your real guests. Their names, faces and in-jokes, turned into suspects, secrets and{" "}
              <span className="bg-white/85 px-1 text-transparent select-none">a motive</span>. Print the case file tonight.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <a href="#cf-stories" style={head} className="bg-[#c1121f] px-7 py-3.5 text-base font-bold tracking-[0.14em] uppercase">
                Choose your case
              </a>
              <a href="/sample/sample-kit.pdf" style={head} className="border border-white/40 px-7 py-3.5 text-base tracking-[0.14em] uppercase">
                Read sample file
              </a>
            </div>
            <p style={type} className="mt-6 text-sm text-white/55">6–16 guests · From {PRICING.standardLabel} · Delivered in minutes</p>
          </div>

          {/* Manila folder */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -top-6 left-6 h-10 w-36 rounded-t-md bg-[#d9c99f]" />
            <div className="relative rotate-1 rounded-md bg-[#e9dcb8] p-7 text-[#141414] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)]">
              <div className="flex items-start justify-between border-b border-dashed border-[#141414]/40 pb-4">
                <div>
                  <p style={type} className="text-xs tracking-widest">SUSPECT FILE #03</p>
                  <p style={head} className="mt-1 text-3xl font-bold uppercase">Aunty Sue Brightwater</p>
                  <p style={type} className="mt-1 text-sm">Occupation: prize rose grower</p>
                </div>
                <div className="relative h-24 w-20 shrink-0 rotate-3 border-4 border-white shadow-md">
                  <Image src="/images/portrait-aunty-sue.jpg" alt="Suspect portrait of Aunty Sue" fill sizes="80px" className="object-cover grayscale contrast-125" />
                </div>
              </div>
              <ul style={type} className="mt-4 space-y-2 text-sm leading-relaxed">
                <li>MOTIVE: Long feud over the pōhutukawa.</li>
                <li>
                  ALIBI: <span className="bg-[#141414] px-1 text-[#141414]">in the garden shed</span> (unconfirmed)
                </li>
                <li>LAST SEEN: 8:31 pm, near the boatshed.</li>
              </ul>
              <div className="mt-5 flex justify-end">
                <Stamp>Confidential</Stamp>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Evidence tape */}
      <div style={head} className="-rotate-1 overflow-hidden whitespace-nowrap bg-[#e9b200] py-2 text-sm font-bold tracking-[0.3em] text-[#141414] uppercase">
        {"Crime scene · Do not cross · Murder mystery party kits · Made in Aotearoa · ".repeat(6)}
      </div>

      {/* Stories */}
      <section id="cf-stories" className="bg-[#f7f3ea] py-24 text-[#141414]">
        <div className="mx-auto max-w-6xl px-5">
          <p style={type} className="text-sm text-[#c1121f]">OPEN CASES: 4</p>
          <h2 style={head} className="mt-2 text-5xl font-bold uppercase">Choose your case</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {stories.map((s, i) => (
              <Link key={s.id} href={`/stories/${s.id}`} className="group relative block bg-[#e9dcb8] p-4 shadow-md transition hover:-rotate-1 hover:shadow-xl">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src={s.image} alt={s.alt} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover sepia-[0.35] transition group-hover:sepia-0" />
                  <span style={type} className="absolute top-3 left-3 bg-[#141414] px-2 py-1 text-xs text-[#f7f3ea]">
                    EXHIBIT {String.fromCharCode(65 + i)}
                  </span>
                </div>
                <div className="px-2 pt-5 pb-2">
                  <p style={type} className="text-xs tracking-widest text-[#141414]/70">{s.eyebrow.toUpperCase()} · {s.guests} · {s.age}</p>
                  <h3 style={head} className="mt-2 text-3xl font-bold uppercase">{s.title}</h3>
                  <p className="mt-2 leading-relaxed">{s.tagline}</p>
                  <p style={head} className="mt-4 text-sm font-bold tracking-[0.18em] text-[#c1121f] uppercase">Open file →</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How */}
      <section id="cf-how" className="py-24">
        <div className="mx-auto max-w-6xl px-5">
          <h2 style={head} className="text-5xl font-bold uppercase">Standard procedure</h2>
          <div className="mt-12 grid gap-px bg-white/15 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="bg-[#141414] p-8">
                <p style={type} className="text-5xl text-[#c1121f]">{s.n}</p>
                <h3 style={head} className="mt-4 text-2xl font-bold uppercase">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-white/70">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kit */}
      <section className="bg-[#1d1d1d] py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-2">
          <div className="relative aspect-[4/3] border-[10px] border-white bg-white shadow-2xl -rotate-2">
            <Image src="/images/kit-flatlay.jpg" alt="Printed murder mystery kit laid out on a table" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
            <span className="absolute -top-4 left-1/2 h-8 w-28 -translate-x-1/2 rotate-2 bg-[#e9dcb8]/80" />
          </div>
          <div>
            <p style={type} className="text-sm text-[#c1121f]">EVIDENCE INVENTORY</p>
            <h2 style={head} className="mt-2 text-5xl font-bold uppercase">What&apos;s in the file</h2>
            <ul className="mt-8 space-y-4">
              {KIT_PIECES.map((k, i) => (
                <li key={k.title} className="flex gap-4 border-b border-white/10 pb-4">
                  <span style={type} className="text-[#c1121f]">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p style={head} className="text-lg font-bold uppercase">{k.title}</p>
                    <p className="text-sm text-white/65">{k.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="cf-price" className="bg-[#f7f3ea] py-24 text-[#141414]">
        <div className="mx-auto max-w-4xl px-5 text-center">
          <h2 style={head} className="text-5xl font-bold uppercase">Investigation fees</h2>
          <p className="mt-3">One payment per party. Print as many copies as you need.</p>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {[
              { t: "Standard case", g: "6 to 10 guests", p: PRICING.standardLabel },
              { t: "Major inquiry", g: "11 to 16 guests", p: PRICING.largeLabel },
            ].map((x, i) => (
              <div key={x.t} className="relative border-2 border-[#141414] bg-white p-8 text-left">
                {i === 1 && <Stamp className="absolute -top-4 right-4 bg-white">Most wanted</Stamp>}
                <p style={type} className="text-sm">{x.t.toUpperCase()}</p>
                <p style={head} className="mt-1 text-xl uppercase">{x.g}</p>
                <p style={head} className="mt-5 text-6xl font-bold">{x.p}</p>
                <a href="#cf-stories" style={head} className="mt-6 block bg-[#141414] py-3 text-center tracking-[0.14em] text-white uppercase">
                  Open a case
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-5">
          <h2 style={head} className="text-5xl font-bold uppercase">Interrogation</h2>
          <dl className="mt-10 space-y-8">
            {FAQ.map((f) => (
              <div key={f.q}>
                <dt style={type} className="text-lg">Q. {f.q}</dt>
                <dd className="mt-2 border-l-2 border-[#c1121f] pl-4 text-white/75">A. {f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <footer className="border-t border-white/10 py-10">
        <div style={type} className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 text-sm text-white/50">
          <span>CAST OF SUSPECTS · AOTEAROA NEW ZEALAND</span>
          <span>FILE CLOSED.</span>
        </div>
      </footer>
    </div>
  );
}
