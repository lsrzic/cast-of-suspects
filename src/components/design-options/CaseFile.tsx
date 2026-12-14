import Image from "next/image";
import Link from "next/link";
import { FAQ, KIT_PIECES, PRICING, STEPS, getStories } from "./content";
import { Words } from "./fx";

/* OPTION 1 — CASE FILE
   Film-noir detective dossier. Torch-lit hero, an evidence board with red string, typed transcripts.
   Fonts: Anton (display), Special Elite (typewriter), IBM Plex Mono (body).
   Palette: noir #0d0d0d, manila #e9dcb8, evidence red #d0101e, tape yellow #f2c200, paper #f4efe4 */

const display = { fontFamily: "var(--font-anton), Impact, sans-serif" };
const typed = { fontFamily: "var(--font-special-elite), monospace" };
const mono = { fontFamily: "var(--font-plex-mono), monospace" };

const BOARD = [
  { left: "1%", top: "5%", rot: "-4deg" },
  { left: "65%", top: "0%", rot: "3deg" },
  { left: "5%", top: "53%", rot: "2.5deg" },
  { left: "63%", top: "50%", rot: "-3deg" },
];

function Tape({ text, className = "", reverse = false }: { text: string; className?: string; reverse?: boolean }) {
  return (
    <div className={`overflow-hidden border-y-2 border-black/80 bg-[#f2c200] py-2.5 text-[#0d0d0d] ${className}`}>
      <div className={`fx-marquee ${reverse ? "reverse" : ""}`} style={{ ["--speed" as string]: "60s" }}>
        {[0, 1].map((k) => (
          <span key={k} style={display} className="shrink-0 pr-6 text-lg tracking-[0.25em] whitespace-nowrap uppercase">
            {Array(8).fill(text).join("  ✕  ")}  ✕
          </span>
        ))}
      </div>
    </div>
  );
}

export default function CaseFile() {
  const stories = getStories();
  return (
    <div style={mono} className="bg-[#0d0d0d] text-[#f4efe4] selection:bg-[#d0101e] selection:text-white">
      {/* ---------- HERO: torch-lit table ---------- */}
      <section data-fx-pointer className="fx-grain relative isolate flex min-h-[100svh] flex-col overflow-hidden">
        <div className="absolute inset-0 -z-20">
          <Image src="/images/dinner-party.jpg" alt="" fill sizes="100vw" preload className="object-cover grayscale contrast-[1.35] brightness-[0.9]" />
        </div>
        {/* Dark veil with a torch-shaped hole that follows the pointer */}
        <div className="fx-spotlight absolute inset-0 -z-10 bg-[#0d0d0d]/[0.94]" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#0d0d0d] via-transparent to-[#0d0d0d]/60" />

        <nav className="relative z-10 flex items-center justify-between px-6 py-6 lg:px-12">
          <span style={typed} className="text-lg">
            Cast of Suspects<span className="fx-blink text-[#d0101e]">_</span>
          </span>
          <div className="hidden items-center gap-10 text-[11px] tracking-[0.3em] uppercase md:flex">
            <a href="#cf-board" className="hover:text-[#d0101e]">Evidence</a>
            <a href="#cf-how" className="hover:text-[#d0101e]">Procedure</a>
            <a href="#cf-fees" className="hover:text-[#d0101e]">Fees</a>
            <a href="#cf-board" className="border border-[#f4efe4]/60 px-5 py-2.5 transition hover:border-[#d0101e] hover:bg-[#d0101e]">Open a case</a>
          </div>
        </nav>

        <div className="relative z-10 mt-auto px-6 pb-10 lg:px-12">
          <p style={typed} className="text-sm text-[#d0101e]">
            <span className="fx-type" style={{ ["--steps" as string]: 38 }}>CASE NO. NZ-2026-0614 / AOTEAROA / OPEN</span>
          </p>
          <h1 style={display} className="mt-4 text-[17vw] leading-[0.82] tracking-[-0.01em] uppercase lg:text-[12.5vw]">
            <Words text="Someone at" />
            <br />
            <Words text="this table" delay={150} />
            <br />
            <span className="text-[#d0101e]">
              <Words text="did it." delay={300} />
            </span>
          </h1>
          <div className="mt-10 grid gap-8 border-t border-[#f4efe4]/20 pt-8 md:grid-cols-[1.2fr_1fr_auto] md:items-end">
            <p className="max-w-md text-sm leading-relaxed text-[#f4efe4]/75">
              A Kiwi murder mystery written around your real guests. Their names, faces and in-jokes become suspects, secrets and{" "}
              <span className="cursor-help bg-[#f4efe4] text-[#f4efe4] transition hover:bg-transparent hover:text-[#d0101e]">one very good motive</span>.
            </p>
            <p style={typed} className="text-xs leading-relaxed text-[#f4efe4]/55">
              6–16 suspects · from {PRICING.standardLabel}
              <br />
              Delivered in minutes · Print at home
            </p>
            <div className="flex gap-3">
              <a href="#cf-board" className="group relative overflow-hidden bg-[#d0101e] px-7 py-4 text-xs tracking-[0.3em] uppercase">
                <span className="relative z-10 block transition duration-500 group-hover:-translate-y-[180%]">Choose your case</span>
                <span className="absolute inset-0 translate-y-full bg-[#f4efe4] transition duration-500 group-hover:translate-y-0" />
                <span className="absolute inset-0 z-10 flex translate-y-full items-center justify-center text-[#0d0d0d] transition duration-500 group-hover:translate-y-0">Choose your case</span>
              </a>
            </div>
          </div>
          <p style={typed} className="mt-8 hidden text-[11px] tracking-[0.2em] text-[#f4efe4]/40 uppercase md:block">↖ Move your torch over the table</p>
        </div>
      </section>

      <div className="relative z-10 -my-3">
        <Tape text="Crime scene · Do not cross" className="-rotate-2" />
        <Tape text="Personalised murder mystery kits" className="-mt-8 rotate-1" reverse />
      </div>

      {/* ---------- EVIDENCE BOARD ---------- */}
      <section id="cf-board" className="relative bg-[#2b2118] py-28" style={{ backgroundImage: "radial-gradient(#3a2d21 1px, transparent 1.4px)", backgroundSize: "7px 7px" }}>
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p style={typed} className="text-sm text-[#f2c200]">Exhibits A–D · Open cases: 4</p>
              <h2 style={display} className="mt-2 text-7xl uppercase sm:text-8xl">
                <Words text="The evidence board" />
              </h2>
            </div>
            <p className="max-w-xs text-sm text-[#f4efe4]/60">Four Kiwi stories, each with a fixed clue trail tested for every guest count from 6 to 16. Pick your case.</p>
          </div>

          <div data-fx="draw" className="relative mt-16 grid gap-12 md:grid-cols-2 lg:block lg:h-[1080px]">
            {/* red string */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full lg:block" aria-hidden="true">
              {["M18 5.5 Q34 30 50 45", "M82 0.5 Q66 25 50 45", "M22 53.5 Q37 50 50 45", "M80 50.5 Q64 49 50 45"].map((d, i) => (
                <path key={d} d={d} pathLength={1} className="draw" style={{ ["--i" as string]: i }} stroke="#d0101e" strokeWidth="2.5" fill="none" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            <div className="absolute top-[45%] left-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
              <div className="relative rotate-[-6deg] bg-[#f4efe4] px-6 py-4 text-center text-[#0d0d0d] shadow-2xl">
                <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-[#d0101e] shadow-[0_2px_3px_rgba(0,0,0,.5)]" />
                <p style={typed} className="text-xs">PRIME SUSPECT</p>
                <p style={display} className="text-5xl">YOUR GUESTS?</p>
              </div>
            </div>

            {stories.map((s, i) => (
              <Link
                key={s.id}
                href={`/stories/${s.id}`}
                data-fx="up"
                style={{ ["--d" as string]: `${i * 120}ms`, left: BOARD[i].left, top: BOARD[i].top, ["--rot" as string]: BOARD[i].rot }}
                className="group relative block hover:z-30 lg:absolute lg:w-[34%]"
              >
                <div className="relative rotate-[var(--rot)] bg-[#f4efe4] p-3 pb-6 text-[#0d0d0d] shadow-[0_25px_40px_-12px_rgba(0,0,0,0.7)] transition duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-3 group-hover:rotate-0 group-hover:shadow-[0_45px_60px_-15px_rgba(0,0,0,0.8)]">
                  <span className="absolute -top-2 left-1/2 z-10 h-4 w-4 -translate-x-1/2 rounded-full bg-[#d0101e] shadow-[0_2px_3px_rgba(0,0,0,.5)]" />
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={s.image} alt={s.alt} fill sizes="(max-width:1024px) 50vw, 36vw" className="object-cover grayscale-[0.85] transition duration-700 group-hover:grayscale-0" />
                    <span style={display} className="absolute top-3 right-3 bg-[#0d0d0d] px-2.5 py-1 text-sm tracking-widest text-[#f4efe4]">
                      EXHIBIT {String.fromCharCode(65 + i)}
                    </span>
                  </div>
                  <div className="px-2 pt-4">
                    <p style={typed} className="text-[11px] text-[#0d0d0d]/60">{s.eyebrow} · {s.guests} · {s.age}</p>
                    <h3 style={display} className="mt-1 text-4xl leading-none uppercase">{s.title}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#0d0d0d]/75">{s.tagline}</p>
                    <p className="mt-3 inline-flex items-center gap-2 text-[11px] tracking-[0.3em] text-[#d0101e] uppercase">
                      Open file <span className="transition group-hover:translate-x-1.5">→</span>
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- PROCEDURE ---------- */}
      <section id="cf-how" className="fx-grain relative overflow-hidden py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <p style={typed} className="text-sm text-[#d0101e]">Standard operating procedure</p>
          <div className="mt-10 divide-y divide-[#f4efe4]/15 border-y border-[#f4efe4]/15">
            {STEPS.map((s, i) => (
              <div key={s.n} data-fx="up" style={{ ["--d" as string]: `${i * 100}ms` }} className="group grid items-center gap-6 py-10 md:grid-cols-[14rem_1fr_1fr]">
                <span style={{ ...display, WebkitTextStroke: "1.5px currentColor" }} className="text-[9rem] leading-[0.8] text-[#f4efe4] [-webkit-text-fill-color:transparent] transition duration-500 group-hover:text-[#d0101e] group-hover:[-webkit-text-fill-color:#d0101e]">
                  {s.n}
                </span>
                <h3 style={display} className="text-5xl uppercase">{s.title}</h3>
                <p className="text-sm leading-relaxed text-[#f4efe4]/65">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- INVENTORY ---------- */}
      <section className="bg-[#f4efe4] py-32 text-[#0d0d0d]">
        <div className="mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-[1fr_1fr] lg:px-12">
          <div className="lg:sticky lg:top-12 lg:self-start">
            <p style={typed} className="text-sm text-[#d0101e]">Evidence inventory</p>
            <h2 style={display} className="mt-2 text-7xl leading-[0.9] uppercase sm:text-8xl">
              <Words text="What's in the file" />
            </h2>
            <div data-fx="clip" className="relative mt-10 aspect-[4/3] overflow-hidden">
              <Image src="/images/kit-flatlay.jpg" alt="The printed kit laid out on a table" fill sizes="(max-width:1024px) 100vw, 45vw" className="object-cover" />
            </div>
          </div>
          <ul className="space-y-5 lg:pt-40">
            {KIT_PIECES.map((k, i) => (
              <li key={k.title} data-fx="up" style={{ ["--d" as string]: `${i * 60}ms` }} className="group relative flex gap-6 border border-[#0d0d0d]/15 bg-white p-6 transition duration-500 hover:-rotate-1 hover:border-[#0d0d0d]">
                {/* luggage-style evidence tag */}
                <span style={display} className="relative flex h-16 w-12 shrink-0 items-end justify-center bg-[#f2c200] pb-2 text-2xl [clip-path:polygon(50%_0,100%_18%,100%_100%,0_100%,0_18%)]">
                  {i + 1}
                  <span className="absolute top-3 h-2 w-2 rounded-full bg-[#f4efe4]" />
                </span>
                <div>
                  <p style={display} className="text-2xl uppercase">{k.title}</p>
                  <p className="mt-1 text-sm text-[#0d0d0d]/65">{k.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- FEES: evidence bags ---------- */}
      <section id="cf-fees" className="py-32">
        <div className="mx-auto max-w-6xl px-6 lg:px-12">
          <h2 style={display} className="text-center text-7xl uppercase sm:text-8xl">
            <Words text="Investigation fees" />
          </h2>
          <p className="mt-4 text-center text-sm text-[#f4efe4]/60">One payment per party. Print as many copies as you need.</p>
          <div className="mt-16 grid gap-10 md:grid-cols-2">
            {[
              { t: "Standard case", g: "6–10 suspects", p: PRICING.standardLabel, r: "-1.5deg" },
              { t: "Major inquiry", g: "11–16 suspects", p: PRICING.largeLabel, r: "1.5deg" },
            ].map((x, i) => (
              <div key={x.t} data-fx="up" style={{ ["--d" as string]: `${i * 150}ms` }}>
                <div style={{ transform: `rotate(${x.r})` }} className="rounded-sm border border-white/25 bg-white/[0.06] p-2 transition duration-500 hover:rotate-0">
                  <div className="border-b-4 border-dashed border-white/25 bg-[#d0101e] px-6 py-3 text-xs tracking-[0.4em] uppercase">Evidence · Do not tamper</div>
                  <div className="p-8">
                    <div style={typed} className="grid grid-cols-2 gap-y-3 text-sm text-[#f4efe4]/70">
                      <span>ITEM:</span>
                      <span className="text-[#f4efe4]">{x.t}</span>
                      <span>SUSPECTS:</span>
                      <span className="text-[#f4efe4]">{x.g}</span>
                      <span>COLLECTED BY:</span>
                      <span className="text-[#f4efe4]">The host</span>
                    </div>
                    <p style={display} className="mt-8 text-8xl">{x.p}</p>
                    <a href="#cf-board" className="mt-8 block border border-[#f4efe4]/40 py-4 text-center text-xs tracking-[0.3em] uppercase transition hover:bg-[#f4efe4] hover:text-[#0d0d0d]">
                      Open a case
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- TRANSCRIPT ---------- */}
      <section className="border-t border-[#f4efe4]/10 py-32">
        <div className="mx-auto max-w-4xl px-6">
          <p style={typed} className="text-sm text-[#d0101e]">Interview room 2 · Transcript</p>
          <h2 style={display} className="mt-2 text-7xl uppercase">Interrogation</h2>
          <div className="mt-12 space-y-10">
            {FAQ.map((f, i) => (
              <div key={f.q} data-fx="up" className="grid gap-3 md:grid-cols-[6rem_1fr]">
                <span style={typed} className="text-xs text-[#f4efe4]/40">21:{String(4 + i * 7).padStart(2, "0")}:{String(13 + i * 11).padStart(2, "0")}</span>
                <div>
                  <p style={typed} className="text-lg">DET: {f.q}</p>
                  <p className="mt-2 border-l-2 border-[#d0101e] pl-4 text-sm leading-relaxed text-[#f4efe4]/70">HOST: {f.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="relative overflow-hidden pt-10 pb-24">
        <Tape text="Case closed · Case closed" className="rotate-1" />
        <p style={{ ...display, WebkitTextStroke: "1px rgba(244,239,228,.35)", WebkitTextFillColor: "transparent" }} className="mt-16 text-center text-[19vw] leading-[0.8] uppercase">
          Case closed
        </p>
        <div style={typed} className="mt-8 flex flex-wrap justify-between gap-4 px-6 text-xs text-[#f4efe4]/45 lg:px-12">
          <span>Cast of Suspects · Aotearoa New Zealand</span>
          <span>All suspects fictional. Mostly.</span>
        </div>
      </footer>
    </div>
  );
}
