import Image from "next/image";
import Link from "next/link";
import { FAQ, FEATURES, KIT_PIECES, PRICING, STEPS, getStories } from "./content";
import { Words } from "./fx";

/* OPTION 2 — FRONT PAGE
   The site as a special-edition broadsheet. Blackletter masthead, halftone photos, column rules,
   classifieds and letters to the editor.
   Fonts: UnifrakturCook (masthead), Playfair Display (headlines), Source Serif 4 (columns), Libre Franklin (labels).
   Palette: newsprint #f1ece0, ink #141210, press red #b3121b, rule #cfc6b2 */

const fraktur = { fontFamily: "var(--font-fraktur), serif" };
const head = { fontFamily: "var(--font-playfair), Georgia, serif" };
const text = { fontFamily: "var(--font-source-serif), Georgia, serif" };
const label = { fontFamily: "var(--font-franklin), Arial, sans-serif" };

const SIGNOFFS = ["Thrifty in Timaru", "Counting heads in Kirikiriroa", "Busy in Ōtautahi", "Squeamish in Whanganui"];

function Kicker({ children, red = false }: { children: React.ReactNode; red?: boolean }) {
  return (
    <p style={label} className={`text-[11px] font-bold tracking-[0.22em] uppercase ${red ? "text-[#b3121b]" : ""}`}>
      {children}
    </p>
  );
}

function SectionHead({ letter, title }: { letter: string; title: string }) {
  return (
    <div className="flex items-end justify-between gap-6 border-b-[3px] border-[#141210] pb-3">
      <h2 style={head} className="text-4xl font-black tracking-tight sm:text-5xl">
        <Words text={title} />
      </h2>
      <span style={label} className="shrink-0 text-[11px] font-bold tracking-[0.22em] uppercase">Section {letter}</span>
    </div>
  );
}

function ExtraStamp() {
  return (
    <div className="relative h-36 w-36 text-[#b3121b]">
      <svg viewBox="0 0 200 200" className="fx-spin absolute inset-0" style={{ ["--speed" as string]: "16s" }} aria-hidden="true">
        <defs>
          <path id="fp-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text style={{ ...label, fontWeight: 800, letterSpacing: "0.32em", fontSize: 17 }} fill="currentColor">
          <textPath href="#fp-circle">EXTRA! EXTRA! · READ ALL ABOUT IT · </textPath>
        </text>
      </svg>
      <div className="absolute inset-[30%] flex items-center justify-center rounded-full bg-[#b3121b] text-[#f1ece0]">
        <span style={fraktur} className="text-3xl leading-none">Extra</span>
      </div>
    </div>
  );
}

export default function FrontPage() {
  const stories = getStories();
  return (
    <div style={{ ...text, ["--paper" as string]: "#f1ece0" }} className="fx-grain relative bg-[#f1ece0] text-[#141210] [--grain:0.12] selection:bg-[#b3121b] selection:text-white">
      {/* ---------- Ticker ---------- */}
      <div style={label} className="overflow-hidden bg-[#141210] py-2 text-[12px] font-semibold tracking-[0.08em] text-[#f1ece0]">
        <div className="fx-marquee" style={{ ["--speed" as string]: "70s" }}>
          {[0, 1].map((k) => (
            <span key={k} className="flex shrink-0 gap-10 pr-10 whitespace-nowrap">
              <span><b className="text-[#ff4b52]">LATEST</b> Aunty Sue questioned over missing secateurs</span>
              <span><b className="text-[#ff4b52]">WEATHER</b> Stormy, with a chance of betrayal</span>
              <span><b className="text-[#ff4b52]">MARKETS</b> Pavlova futures up 12%</span>
              <span><b className="text-[#ff4b52]">BREAKING</b> Kits delivered in minutes, from {PRICING.standardLabel}</span>
              <span><b className="text-[#ff4b52]">SPORT</b> Backyard cricket match abandoned after suspicious incident</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1320px] px-5 lg:px-10">
        {/* ---------- Masthead with ears ---------- */}
        <header className="grid items-center gap-6 pt-8 pb-5 lg:grid-cols-[180px_1fr_180px]">
          <div style={label} className="hidden border border-[#141210] p-3 text-center lg:block">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase">Tonight</p>
            <p style={head} className="mt-1 text-lg leading-tight font-bold italic">Stormy, chance of betrayal</p>
          </div>
          <h1 style={fraktur} className="text-center text-[15vw] leading-[0.9] lg:text-[8.5rem]">
            The Suspect Gazette
          </h1>
          <div style={label} className="hidden border border-[#141210] p-3 text-center lg:block">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase">Price</p>
            <p style={head} className="mt-1 text-2xl font-black">{PRICING.standardLabel}</p>
            <p className="text-[10px]">per party, not per guest</p>
          </div>
        </header>
        <div style={label} className="flex flex-wrap items-center justify-between gap-2 border-y-[3px] border-double border-[#141210] py-2 text-[11px] font-bold tracking-[0.18em] uppercase">
          <span>Vol. XII · No. 4</span>
          <span className="hidden sm:inline">Aotearoa&apos;s only newspaper written about your guests</span>
          <span>Special edition</span>
        </div>
        <nav style={label} className="flex flex-wrap justify-center gap-x-10 gap-y-2 border-b border-[#141210] py-3 text-[12px] font-bold tracking-[0.18em] uppercase">
          <a href="#fp-stories" className="hover:text-[#b3121b]">A · The cases</a>
          <a href="#fp-how" className="hover:text-[#b3121b]">B · How it works</a>
          <a href="#fp-kit" className="hover:text-[#b3121b]">C · This edition</a>
          <a href="#fp-classifieds" className="hover:text-[#b3121b]">D · Classifieds</a>
          <a href="#fp-stories" className="text-[#b3121b]">Create your game →</a>
        </nav>

        {/* ---------- Lead story ---------- */}
        <section className="grid gap-10 border-b-[3px] border-[#141210] py-10 lg:grid-cols-[1fr_300px]">
          <article>
            <div className="flex items-start justify-between gap-6">
              <div>
                <Kicker red>Exclusive · Dinner party in crisis</Kicker>
                <h2 style={head} className="mt-4 text-6xl leading-[0.95] font-black tracking-[-0.02em] sm:text-7xl xl:text-[6.5rem]">
                  <Words text="Local family discovers one of them is a murderer" />
                </h2>
              </div>
              <div className="hidden shrink-0 xl:block">
                <ExtraStamp />
              </div>
            </div>
            <p style={head} className="mt-6 max-w-3xl text-2xl leading-snug italic text-[#3a3631]">
              Suspects &ldquo;all had a motive,&rdquo; says host. Real names, real faces and decades of in-jokes found throughout the evidence.
            </p>

            <figure className="mt-8">
              <div data-fx="clip" className="fx-halftone relative aspect-[16/8] overflow-hidden">
                <Image src="/images/dinner-party.jpg" alt="Guests laughing around a candlelit dinner table holding character booklets" fill sizes="(max-width:1024px) 100vw, 900px" className="object-cover grayscale contrast-125 transition duration-700 hover:grayscale-0" preload />
              </div>
              <figcaption style={label} className="mt-2 flex justify-between text-[11px] text-[#5b554c]">
                <span>Suspects photographed at Saturday&apos;s dinner. All deny involvement. (Hover to develop the photo.)</span>
                <span className="hidden sm:inline">PHOTO: THE HOST</span>
              </figcaption>
            </figure>

            <div className="mt-8 gap-8 text-[16px] leading-[1.65] [column-rule:1px_solid_#cfc6b2] sm:columns-2 lg:columns-3">
              <p>
                <span style={head} className="float-left mt-1 mr-2 text-[5.2rem] leading-[0.75] font-black">A</span>
                Kiwi murder mystery written around your real guests has become the talk of the town this week. Hosts pick one of four local stories, tell Cast of Suspects about everyone coming, and receive a printable kit within minutes.
              </p>
              <p className="mt-4">Every guest is handed a character booklet starring their own photo, secrets and round-by-round cues. Nobody has to pretend to be a stranger.</p>
              <blockquote style={head} className="my-6 break-inside-avoid border-y-2 border-[#141210] py-4 text-center text-2xl leading-tight font-bold italic">
                &ldquo;Better than a box off the shelf.&rdquo;
                <span style={label} className="mt-2 block text-[11px] font-bold tracking-[0.2em] not-italic uppercase">— An aunty, overheard</span>
              </blockquote>
              <p>Twice during the night the table votes on where to search next. Each choice opens a different envelope, yet the case always stays solvable, police confirmed.</p>
              <p className="mt-4">
                Kits cost {PRICING.standardLabel} for six to ten guests and {PRICING.largeLabel} for up to sixteen, printed at home on ordinary A4.
              </p>
            </div>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href="#fp-stories" style={label} className="group relative overflow-hidden bg-[#141210] px-8 py-4 text-sm font-bold tracking-[0.16em] text-[#f1ece0] uppercase">
                <span className="relative z-10">Choose a story</span>
                <span className="absolute inset-0 -translate-x-full bg-[#b3121b] transition duration-500 group-hover:translate-x-0" />
              </a>
              <a href="/sample/sample-kit.pdf" style={label} className="border-2 border-[#141210] px-8 py-4 text-sm font-bold tracking-[0.16em] uppercase transition hover:bg-[#141210] hover:text-[#f1ece0]">
                Read a free sample edition
              </a>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-8 lg:border-l lg:border-[#141210] lg:pl-8">
            <div data-fx="up">
              <Kicker red>Profile</Kicker>
              <div className="fx-halftone relative mt-3 aspect-[4/5] overflow-hidden">
                <Image src="/images/portrait-aunty-sue.jpg" alt="Aunty Sue in her rose garden" fill sizes="300px" className="object-cover grayscale transition duration-700 hover:grayscale-0" />
              </div>
              <h3 style={head} className="mt-3 text-2xl leading-tight font-black">&ldquo;I was nowhere near the boatshed&rdquo;</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#3a3631]">Rose grower and grammar enthusiast Sue Brightwater denies a decades-long feud over the pōhutukawa. <i>Continued on page 4.</i></p>
            </div>
            <div className="border-t border-[#141210] pt-6">
              <Kicker>In brief</Kicker>
              <ul className="mt-4 divide-y divide-[#cfc6b2]">
                {FEATURES.map((f) => (
                  <li key={f.title} className="py-3 text-[15px] leading-snug">
                    <strong style={head} className="text-lg">{f.title}.</strong> {f.text}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>

        {/* ---------- Section A: The cases ---------- */}
        <section id="fp-stories" className="py-14">
          <SectionHead letter="A" title="The cases: four stories now on the stands" />
          <div className="mt-8 grid gap-x-8 gap-y-12 lg:grid-cols-4 lg:divide-x lg:divide-[#cfc6b2]">
            {stories.map((s, i) => (
              <Link key={s.id} href={`/stories/${s.id}`} data-fx="up" style={{ ["--d" as string]: `${i * 100}ms` }} className="group block lg:px-4 lg:first:pl-0">
                <div className="fx-halftone relative aspect-[3/4] overflow-hidden">
                  <Image src={s.image} alt={s.alt} fill sizes="(max-width:1024px) 100vw, 25vw" className="object-cover grayscale-[0.9] transition duration-700 group-hover:scale-[1.04] group-hover:grayscale-0" />
                  <span style={label} className="absolute top-0 left-0 bg-[#141210] px-2.5 py-1.5 text-[11px] font-bold text-[#f1ece0]">No. {i + 1}</span>
                </div>
                <div className="mt-4">
                  <Kicker red>{s.eyebrow}</Kicker>
                  <h3 style={head} className="mt-2 text-3xl leading-[1.02] font-black decoration-2 underline-offset-4 group-hover:underline">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#3a3631]">{s.tagline}</p>
                  <p style={label} className="mt-3 text-[11px] font-bold tracking-[0.14em] uppercase">{s.guests} · {s.age} · Read on →</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ---------- Section B + C ---------- */}
        <section className="grid gap-12 border-t-[3px] border-[#141210] py-14 lg:grid-cols-[1fr_1fr]">
          <div id="fp-how">
            <SectionHead letter="B" title="How it works" />
            <ol className="mt-6">
              {STEPS.map((s, i) => (
                <li key={s.n} data-fx="up" style={{ ["--d" as string]: `${i * 120}ms` }} className="grid grid-cols-[5.5rem_1fr] gap-5 border-b border-[#cfc6b2] py-6">
                  <span style={head} className="text-7xl leading-[0.8] font-black text-[#b3121b] italic">{i + 1}</span>
                  <div>
                    <h3 style={head} className="text-2xl font-black">{s.title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-[#3a3631]">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div id="fp-kit">
            <SectionHead letter="C" title="Inside this edition" />
            <div data-fx="clip" className="fx-halftone relative mt-6 aspect-[16/9] overflow-hidden">
              <Image src="/images/kit-flatlay.jpg" alt="The printed kit on a table" fill sizes="(max-width:1024px) 100vw, 45vw" className="object-cover grayscale-[0.6] transition duration-700 hover:grayscale-0" />
            </div>
            <ul className="mt-6">
              {KIT_PIECES.map((k, i) => (
                <li key={k.title} className="group flex items-baseline gap-3 py-2 text-[15px]">
                  <span style={head} className="font-bold group-hover:text-[#b3121b]">{k.title}</span>
                  <span className="flex-1 translate-y-[-3px] border-b-2 border-dotted border-[#9d9584]" />
                  <span style={label} className="text-[12px] font-bold">p. {i * 2 + 2}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Section D: Classifieds + letters ---------- */}
        <section id="fp-classifieds" className="grid gap-12 border-t-[3px] border-[#141210] py-14 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <SectionHead letter="D" title="Classifieds" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                { t: "WANTED: 6 to 10 suspects", p: PRICING.standardLabel, d: "For cosy dinner. Must bring alibi. Six main roles plus up to four optional guests." },
                { t: "WANTED: 11 to 16 suspects", p: PRICING.largeLabel, d: "Big family do. Christmas, birthdays, reunions. Everyone gets a role and a secret." },
              ].map((c, i) => (
                <div key={c.t} data-fx="up" style={{ ["--d" as string]: `${i * 120}ms` }} className={`border-[3px] border-[#141210] p-6 ${i === 1 ? "bg-[#141210] text-[#f1ece0]" : ""}`}>
                  <p style={label} className="text-[12px] font-black tracking-[0.14em]">{c.t}</p>
                  <p className="mt-3 text-[15px] leading-snug opacity-80">{c.d}</p>
                  <p style={head} className="mt-5 text-6xl font-black">{c.p}</p>
                  <a href="#fp-stories" style={label} className={`mt-5 inline-block border-b-2 pb-0.5 text-[12px] font-bold tracking-[0.14em] uppercase ${i === 1 ? "border-[#ff4b52] text-[#ff4b52]" : "border-[#b3121b] text-[#b3121b]"}`}>
                    Reply to this ad →
                  </a>
                </div>
              ))}
            </div>
            <div style={label} className="mt-4 grid gap-4 text-[12px] leading-snug sm:grid-cols-3">
              <p className="border border-[#141210] p-3"><b>LOST:</b> one pair of prize secateurs, last seen near boatshed. Reward. No questions asked (some questions asked).</p>
              <p className="border border-[#141210] p-3"><b>FOR SALE:</b> alibi, lightly used. Would suit uncle on garage roof.</p>
              <p className="border border-[#141210] p-3"><b>SITUATIONS VACANT:</b> detective for Saturday night. Must enjoy pavlova.</p>
            </div>
          </div>
          <div>
            <SectionHead letter="E" title="Letters to the editor" />
            <div className="mt-6 divide-y divide-[#cfc6b2]">
              {FAQ.map((f, i) => (
                <div key={f.q} data-fx="up" className="py-5">
                  <p style={head} className="text-xl font-bold italic">Sir, {f.q.charAt(0).toLowerCase() + f.q.slice(1)}</p>
                  <p style={label} className="mt-1 text-[11px] font-bold tracking-[0.14em] text-[#5b554c] uppercase">— {SIGNOFFS[i]}</p>
                  <p className="mt-3 text-[15px] leading-relaxed"><b>Editor replies:</b> {f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Footer imprint ---------- */}
      <footer className="border-t-[3px] border-[#141210] bg-[#141210] pt-14 pb-24 text-[#f1ece0]">
        <div className="mx-auto max-w-[1320px] px-5 lg:px-10">
          <p style={fraktur} className="text-center text-[13vw] leading-none text-[#f1ece0]/90 lg:text-[9rem]">The Suspect Gazette</p>
          <div style={label} className="mt-8 flex flex-wrap justify-between gap-3 border-t border-[#f1ece0]/25 pt-5 text-[11px] tracking-[0.16em] uppercase">
            <span>Printed at home across Aotearoa New Zealand</span>
            <span>Published by Cast of Suspects</span>
            <span>All suspects fictional. Mostly.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
