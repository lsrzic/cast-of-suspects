import Image from "next/image";
import Link from "next/link";
import { FAQ, FEATURES, KIT_PIECES, PRICING, STEPS, getStories } from "./content";

/* OPTION 5 — RETRO PAPERBACK
   1970s pulp mystery paperback. Fonts: Shrikhand (display), Work Sans (body).
   Palette: chocolate #3b2416, burnt orange #d9622b, mustard #e8a33d, cream #f6e7c8, avocado #7a8a3a */

const display = { fontFamily: "var(--font-shrikhand), cursive" };
const body = { fontFamily: "var(--font-work-sans), sans-serif" };

function Stripes({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col ${className}`} aria-hidden="true">
      <span className="h-3 bg-[#e8a33d]" />
      <span className="h-3 bg-[#d9622b]" />
      <span className="h-3 bg-[#a63d1f]" />
      <span className="h-3 bg-[#7a8a3a]" />
    </div>
  );
}

export default function RetroPaperback() {
  const stories = getStories();
  return (
    <div style={body} className="bg-[#f6e7c8] text-[#3b2416]">
      {/* Nav */}
      <nav className="bg-[#3b2416] text-[#f6e7c8]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span style={display} className="text-2xl text-[#e8a33d]">Cast of Suspects</span>
          <div className="hidden items-center gap-7 text-sm font-semibold tracking-wide uppercase md:flex">
            <a href="#rp-stories">The series</a>
            <a href="#rp-how">How it works</a>
            <a href="#rp-price">Price</a>
            <a href="#rp-stories" className="rounded-full bg-[#d9622b] px-5 py-2 text-[#f6e7c8]">Get yours</a>
          </div>
        </div>
      </nav>
      <Stripes />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 -right-40 h-[560px] w-[560px] rounded-full bg-[#e8a33d]/40" />
        <div className="pointer-events-none absolute -top-20 -right-20 h-[400px] w-[400px] rounded-full bg-[#d9622b]/35" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-sm font-bold tracking-[0.3em] text-[#a63d1f] uppercase">A Kiwi whodunnit · Starring your guests</p>
            <h1 style={display} className="mt-5 text-6xl leading-[1.02] sm:text-7xl">
              Murder,
              <br />
              <span className="text-[#d9622b]">she printed.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed">
              A groovy, personalised murder mystery party written around the people at your table. Their names, faces and family legends, bound into one thrilling night.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#rp-stories" className="rounded-full bg-[#3b2416] px-8 py-4 font-bold text-[#f6e7c8] shadow-[0_6px_0_#a63d1f] transition hover:translate-y-0.5 hover:shadow-[0_4px_0_#a63d1f]">
                Pick a paperback
              </a>
              <a href="/sample/sample-kit.pdf" className="font-bold underline decoration-[#d9622b] decoration-2 underline-offset-4">Read a free chapter</a>
            </div>
            <p className="mt-6 text-sm font-semibold">6–16 guests · only {PRICING.standardLabel}</p>
          </div>

          {/* Paperback cover */}
          <div className="relative mx-auto w-full max-w-xs">
            <div className="rotate-3 overflow-hidden rounded-sm bg-[#3b2416] shadow-[16px_20px_0_rgba(59,36,22,0.25)]">
              <div className="flex items-center justify-between px-4 pt-4 text-[10px] font-bold tracking-[0.2em] text-[#e8a33d] uppercase">
                <span>Suspects Library</span>
                <span>No. 3 · 99c</span>
              </div>
              <p style={display} className="px-4 pt-3 text-4xl leading-none text-[#f6e7c8]">The Rose Garden Affair</p>
              <div className="relative mx-4 mt-4 aspect-[4/5] overflow-hidden rounded-t-full border-4 border-[#e8a33d]">
                <Image src="/images/portrait-aunty-sue.jpg" alt="Aunty Sue on a retro paperback cover" fill sizes="320px" className="object-cover sepia-[0.3] saturate-150" preload />
              </div>
              <p className="px-4 py-4 text-sm text-[#f6e7c8]/85 italic">&ldquo;She had secateurs, a motive and no alibi...&rdquo;</p>
              <Stripes />
            </div>
          </div>
        </div>
      </section>

      {/* Stories */}
      <section id="rp-stories" className="bg-[#3b2416] py-24 text-[#f6e7c8]">
        <div className="mx-auto max-w-6xl px-5">
          <h2 style={display} className="text-center text-5xl text-[#e8a33d] sm:text-6xl">The complete series</h2>
          <p className="mt-3 text-center text-[#f6e7c8]/75">Collect all four. Each one for 6 to 16 guests.</p>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stories.map((s, i) => (
              <Link key={s.id} href={`/stories/${s.id}`} className="group block overflow-hidden rounded-sm bg-[#f6e7c8] text-[#3b2416] shadow-[8px_8px_0_#d9622b] transition hover:-translate-y-2 hover:rotate-[-1.5deg]">
                <div className="flex justify-between px-3 pt-3 text-[10px] font-bold tracking-[0.18em] text-[#a63d1f] uppercase">
                  <span>No. {i + 1}</span>
                  <span>{s.age}</span>
                </div>
                <h3 style={display} className="px-3 pt-2 text-2xl leading-tight">{s.title}</h3>
                <div className="relative mx-3 mt-3 aspect-[3/4] overflow-hidden rounded-t-[999px] border-[3px] border-[#3b2416]">
                  <Image src={s.image} alt={s.alt} fill sizes="(max-width:640px) 100vw, 25vw" className="object-cover saturate-[1.2]" />
                </div>
                <p className="px-3 pt-3 text-sm leading-snug">{s.tagline}</p>
                <p className="px-3 pt-3 pb-4 text-xs font-bold tracking-wide text-[#a63d1f] uppercase">{s.guests} →</p>
                <Stripes />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How */}
      <section id="rp-how" className="py-24">
        <div className="mx-auto max-w-6xl px-5">
          <h2 style={display} className="text-5xl sm:text-6xl">How it works</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.n} className="relative rounded-[2rem] p-8" style={{ backgroundColor: ["#e8a33d", "#d9622b", "#7a8a3a"][i], color: i === 0 ? "#3b2416" : "#f6e7c8" }}>
                <p style={display} className="text-6xl opacity-60">{i + 1}</p>
                <h3 className="mt-3 text-2xl font-bold">{s.title}</h3>
                <p className="mt-2 leading-relaxed opacity-90">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kit */}
      <section className="bg-[#efd9ad] py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border-[6px] border-[#3b2416]">
            <Image src="/images/kit-flatlay.jpg" alt="Printed murder mystery kit" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover sepia-[0.25]" />
          </div>
          <div>
            <h2 style={display} className="text-5xl">Inside the cover</h2>
            <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {KIT_PIECES.map((k) => (
                <li key={k.title}>
                  <p className="font-bold">
                    <span className="text-[#d9622b]">●</span> {k.title}
                  </p>
                  <p className="mt-1 text-sm opacity-80">{k.detail}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-2">
              {FEATURES.map((f) => (
                <span key={f.title} className="rounded-full border-2 border-[#3b2416] px-3 py-1 text-xs font-bold">{f.title}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="rp-price" className="py-24">
        <div className="mx-auto max-w-4xl px-5 text-center">
          <h2 style={display} className="text-5xl sm:text-6xl">Far out prices</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {[
              { g: "6 to 10 guests", p: PRICING.standardLabel, bg: "#f6e7c8", fg: "#3b2416" },
              { g: "11 to 16 guests", p: PRICING.largeLabel, bg: "#3b2416", fg: "#f6e7c8" },
            ].map((x) => (
              <div key={x.g} className="rounded-[2rem] border-4 border-[#3b2416] p-8" style={{ backgroundColor: x.bg, color: x.fg }}>
                <p className="font-bold tracking-wide uppercase">{x.g}</p>
                <p style={display} className="mt-3 text-6xl text-[#d9622b]">{x.p}</p>
                <a href="#rp-stories" className="mt-6 inline-block rounded-full bg-[#d9622b] px-8 py-3 font-bold text-[#f6e7c8]">Pick a story</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-24">
        <div className="mx-auto max-w-3xl px-5">
          <h2 style={display} className="text-5xl">Burning questions</h2>
          <div className="mt-8 space-y-4">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl bg-[#efd9ad] p-5">
                <summary className="flex cursor-pointer list-none justify-between text-lg font-bold">
                  {f.q}
                  <span className="text-[#d9622b] transition group-open:rotate-45">✚</span>
                </summary>
                <p className="mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Stripes />
      <footer className="bg-[#3b2416] py-10 text-[#f6e7c8]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5">
          <span style={display} className="text-2xl text-[#e8a33d]">Cast of Suspects</span>
          <span className="text-sm">The End? · Printed in Aotearoa New Zealand</span>
        </div>
      </footer>
    </div>
  );
}
