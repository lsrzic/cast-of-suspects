import Image from "next/image";
import Link from "next/link";
import { FAQ, FEATURES, KIT_PIECES, PRICING, STEPS, getStories } from "./content";

/* OPTION 3 — PARTY POP
   Playful neo-brutalist party energy. Fonts: Archivo Black (display), Space Grotesk (body).
   Palette: lemon #ffe14d, hot pink #ff5d8f, cobalt #2d4bff, mint #3ee0a1, black #111 */

const display = { fontFamily: "var(--font-archivo-black), sans-serif" };
const body = { fontFamily: "var(--font-space-grotesk), sans-serif" };
const box = "border-[3px] border-[#111] shadow-[6px_6px_0_#111]";
const cardColours = ["bg-[#ff5d8f]", "bg-[#3ee0a1]", "bg-[#2d4bff] text-white", "bg-[#ffe14d]"];

export default function PartyPop() {
  const stories = getStories();
  return (
    <div style={body} className="bg-[#fffaf0] text-[#111]">
      {/* Nav */}
      <nav className="border-b-[3px] border-[#111] bg-[#fffaf0]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span style={display} className="flex items-center gap-2 text-xl">
            <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-[#ff5d8f] text-lg ${box} shadow-[3px_3px_0_#111]`}>?</span>
            cast of suspects
          </span>
          <div className="hidden items-center gap-6 font-bold md:flex">
            <a href="#pp-stories">Stories</a>
            <a href="#pp-how">How it works</a>
            <a href="#pp-price">Pricing</a>
            <a href="#pp-stories" className={`rounded-full bg-[#ffe14d] px-5 py-2 ${box} shadow-[3px_3px_0_#111]`}>Make my game</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#ffe14d]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div>
            <span className={`inline-block rotate-[-3deg] rounded-full bg-white px-4 py-1.5 text-sm font-bold ${box} shadow-[3px_3px_0_#111]`}>
              🇳🇿 Made for Kiwi parties
            </span>
            <h1 style={display} className="mt-6 text-6xl leading-[0.92] tracking-tight sm:text-7xl lg:text-8xl">
              Your mates.
              <br />
              <span className="text-[#2d4bff]">Your aunties.</span>
              <br />
              <span className="relative inline-block">
                Your killer.
                <svg viewBox="0 0 300 20" className="absolute -bottom-3 left-0 w-full text-[#ff5d8f]" aria-hidden="true">
                  <path d="M3 14 C80 2, 200 2, 297 12" stroke="currentColor" strokeWidth="7" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-lg text-xl font-medium">
              A murder mystery party written about your actual guests: their faces, jobs and the in-jokes only your crew gets. Printable in minutes.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <a href="#pp-stories" className={`rounded-xl bg-[#ff5d8f] px-7 py-4 text-lg font-bold ${box} transition hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0_#111]`}>
                Pick a story →
              </a>
              <a href="/sample/sample-kit.pdf" className={`rounded-xl bg-white px-7 py-4 text-lg font-bold ${box}`}>
                Free sample
              </a>
            </div>
            <p className="mt-6 font-bold">6–16 guests · from {PRICING.standardLabel} · ready tonight</p>
          </div>

          <div className="relative mx-auto w-full max-w-sm">
            <div className={`absolute -top-6 -right-4 z-10 rotate-12 rounded-full bg-[#3ee0a1] px-5 py-5 text-center ${box}`}>
              <p style={display} className="text-2xl leading-none">~$2</p>
              <p className="text-xs font-bold">per guest</p>
            </div>
            <div className={`rotate-[-3deg] rounded-2xl bg-white p-4 ${box} shadow-[10px_10px_0_#111]`}>
              <div className="relative aspect-square overflow-hidden rounded-xl border-[3px] border-[#111]">
                <Image src="/images/portrait-aunty-sue.jpg" alt="Aunty Sue in her rose garden" fill sizes="384px" className="object-cover" preload />
              </div>
              <p style={display} className="mt-4 text-2xl">Aunty Sue</p>
              <p className="font-medium">Rose grower · grammar police · <span className="rounded bg-[#ff5d8f] px-1.5">suspect</span></p>
            </div>
            <div className={`absolute -bottom-16 -left-6 rotate-6 rounded-xl bg-[#2d4bff] px-4 py-3 text-white ${box}`}>
              <p className="text-sm font-bold">🤫 Secret: wasn&apos;t in the garden at 8:31</p>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div style={display} className="overflow-hidden border-y-[3px] border-[#111] bg-[#111] py-3 text-lg whitespace-nowrap text-[#ffe14d]">
        {"★ WHODUNNIT? ★ YOUR NAN? ★ THE BBQ GUY? ★ YOUR FLATMATE? ".repeat(6)}
      </div>

      {/* Stories */}
      <section id="pp-stories" className="mx-auto max-w-6xl px-5 py-24">
        <h2 style={display} className="text-5xl sm:text-6xl">Pick your party</h2>
        <p className="mt-3 text-lg font-medium">Four Kiwi stories. All of them work for 6 to 16 guests.</p>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {stories.map((s, i) => (
            <Link key={s.id} href={`/stories/${s.id}`} className={`group block rounded-2xl ${cardColours[i % 4]} p-4 ${box} transition hover:-translate-y-1 hover:rotate-[-1deg]`}>
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl border-[3px] border-[#111]">
                <Image src={s.image} alt={s.alt} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
              </div>
              <div className="px-2 pt-5 pb-2">
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <span className="rounded-full border-2 border-[#111] bg-white px-3 py-1 text-[#111]">{s.eyebrow}</span>
                  <span className="rounded-full border-2 border-[#111] bg-white px-3 py-1 text-[#111]">{s.guests}</span>
                </div>
                <h3 style={display} className="mt-4 text-3xl leading-tight">{s.title}</h3>
                <p className="mt-2 font-medium">{s.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How */}
      <section id="pp-how" className="border-y-[3px] border-[#111] bg-[#2d4bff] py-24 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <h2 style={display} className="text-5xl sm:text-6xl">Easy as 1, 2, 3</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.n} className={`rounded-2xl bg-white p-7 text-[#111] ${box} ${i === 1 ? "md:translate-y-6" : ""}`}>
                <span style={display} className={`inline-flex h-14 w-14 items-center justify-center rounded-full text-2xl ${["bg-[#ffe14d]", "bg-[#ff5d8f]", "bg-[#3ee0a1]"][i]} border-[3px] border-[#111]`}>
                  {i + 1}
                </span>
                <h3 style={display} className="mt-5 text-2xl">{s.title}</h3>
                <p className="mt-2 font-medium">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kit + features */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className={`relative aspect-[4/3] overflow-hidden rounded-2xl ${box} shadow-[10px_10px_0_#ff5d8f]`}>
            <Image src="/images/kit-flatlay.jpg" alt="Printed murder mystery kit" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <div>
            <h2 style={display} className="text-5xl">What&apos;s in the box*</h2>
            <p className="mt-2 text-sm font-medium">*It&apos;s a PDF. Print it at home. Way cheaper than a box.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {KIT_PIECES.map((k, i) => (
                <span key={k.title} className={`rounded-full px-4 py-2 font-bold ${["bg-[#ffe14d]", "bg-[#ff5d8f]", "bg-[#3ee0a1]"][i % 3]} border-[3px] border-[#111]`}>
                  {k.title}
                </span>
              ))}
            </div>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <li key={f.title}>
                  <p className="font-bold">✦ {f.title}</p>
                  <p className="text-sm">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pp-price" className="border-y-[3px] border-[#111] bg-[#ff5d8f] py-24">
        <div className="mx-auto max-w-4xl px-5 text-center">
          <h2 style={display} className="text-5xl sm:text-6xl">One price. Whole party.</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {[
              { g: "6–10 guests", p: PRICING.standardLabel, c: "bg-white" },
              { g: "11–16 guests", p: PRICING.largeLabel, c: "bg-[#ffe14d]" },
            ].map((x) => (
              <div key={x.g} className={`rounded-2xl ${x.c} p-8 ${box}`}>
                <p className="text-xl font-bold">{x.g}</p>
                <p style={display} className="mt-3 text-6xl">{x.p}</p>
                <a href="#pp-stories" className={`mt-6 block rounded-xl bg-[#111] py-3 font-bold text-white`}>Let&apos;s go</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 py-24">
        <h2 style={display} className="text-5xl">Questions?</h2>
        <div className="mt-10 space-y-5">
          {FAQ.map((f) => (
            <details key={f.q} className={`group rounded-xl bg-white p-5 ${box} shadow-[4px_4px_0_#111]`}>
              <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-bold">
                {f.q}
                <span style={display} className="text-2xl transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 font-medium">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="bg-[#111] py-10 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5">
          <span style={display} className="text-2xl text-[#ffe14d]">cast of suspects</span>
          <span className="font-medium">Made with ❤ (and a little poison) in Aotearoa</span>
        </div>
      </footer>
    </div>
  );
}
