import Image from "next/image";
import Link from "next/link";
import { FAQ, FEATURES, KIT_PIECES, PRICING, STEPS, getStories } from "./content";
import { Words } from "./fx";

/* OPTION 5 — RETRO PAPERBACK
   1970s pulp mystery paperbacks: spinning sunburst, 3D books on a shelf, chapter headings, sunset stripes.
   Fonts: Shrikhand (display), Work Sans (body).
   Palette: chocolate #3b2416, burnt orange #d9622b, mustard #e8a33d, rust #a63d1f, avocado #7a8a3a, cream #f6e7c8 */

const display = { fontFamily: "var(--font-shrikhand), cursive" };
const body = { fontFamily: "var(--font-work-sans), sans-serif" };
const retroShadow = { textShadow: "3px 3px 0 #e8a33d, 6px 6px 0 #d9622b, 9px 9px 0 #a63d1f" };
const STRIPES = ["#e8a33d", "#d9622b", "#a63d1f", "#7a8a3a"];
const COVERS = ["#a63d1f", "#3b2416", "#7a8a3a", "#d9622b"];

function Stripes({ className = "", thick = "h-3" }: { className?: string; thick?: string }) {
  return (
    <div className={`flex flex-col ${className}`} aria-hidden="true">
      {STRIPES.map((c) => (
        <span key={c} className={thick} style={{ background: c }} />
      ))}
    </div>
  );
}

function Wave({ fill, flip = false }: { fill: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className={`block h-12 w-full ${flip ? "rotate-180" : ""}`} aria-hidden="true">
      <path d="M0 30 C 120 0, 240 0, 360 30 S 600 60, 720 30 S 960 0, 1080 30 S 1320 60, 1440 30 V60 H0 Z" fill={fill} />
    </svg>
  );
}

function Book({ title, image, alt, colour, no, w = "w-[230px]" }: { title: string; image: string; alt: string; colour: string; no: number; w?: string }) {
  return (
    <div className={`fx-book relative aspect-[2/3] ${w}`}>
      <div className="spine flex items-center justify-center" style={{ background: colour, filter: "brightness(0.75)" }}>
        <span style={display} className="rotate-90 text-sm whitespace-nowrap text-[#f6e7c8]">{title}</span>
      </div>
      <span className="pages" />
      <div className="absolute inset-0 overflow-hidden rounded-r-[4px] shadow-[18px_22px_30px_-10px_rgba(59,36,22,0.55)]" style={{ background: colour }}>
        <div className="flex justify-between px-3 pt-3 text-[9px] font-bold tracking-[0.2em] text-[#e8a33d] uppercase">
          <span>Suspects Library</span>
          <span>No. {no}</span>
        </div>
        <p style={display} className="px-3 pt-2 text-[1.45rem] leading-[1.02] text-[#f6e7c8]">{title}</p>
        <div className="relative mx-3 mt-3 aspect-[4/5] overflow-hidden rounded-t-full border-[3px] border-[#e8a33d]">
          <Image src={image} alt={alt} fill sizes="240px" className="object-cover saturate-[1.15] sepia-[0.15]" />
        </div>
        <Stripes className="absolute inset-x-0 bottom-0" thick="h-2" />
        {/* light sheen + spine crease */}
        <span className="pointer-events-none absolute inset-y-0 left-2 w-[3px] bg-black/20" />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/0 via-white/15 to-white/0" />
      </div>
    </div>
  );
}

export default function RetroPaperback() {
  const stories = getStories();
  return (
    <div style={body} className="bg-[#f6e7c8] text-[#3b2416] selection:bg-[#d9622b] selection:text-[#f6e7c8]">
      {/* ---------- Nav ---------- */}
      <nav className="bg-[#3b2416] text-[#f6e7c8]">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-6 py-4 lg:px-10">
          <span style={display} className="text-2xl text-[#e8a33d]">Cast of Suspects</span>
          <div className="hidden items-center gap-8 text-[13px] font-semibold tracking-[0.12em] uppercase md:flex">
            <a href="#rp-shelf" className="hover:text-[#e8a33d]">The series</a>
            <a href="#rp-how" className="hover:text-[#e8a33d]">How it works</a>
            <a href="#rp-price" className="hover:text-[#e8a33d]">Price</a>
            <a href="#rp-shelf" className="rounded-full bg-[#d9622b] px-5 py-2 transition hover:bg-[#e8a33d] hover:text-[#3b2416]">Get yours</a>
          </div>
        </div>
      </nav>
      <Stripes />

      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden" data-fx-pointer>
        <div
          className="fx-sunburst fx-spin pointer-events-none absolute top-1/2 left-[72%] h-[1500px] w-[1500px] -translate-x-1/2 -translate-y-1/2 opacity-90"
          style={{ ["--ray-a" as string]: "#f1d9a6", ["--ray-b" as string]: "#f6e7c8", ["--speed" as string]: "90s" }}
        />
        <div className="pointer-events-none absolute top-1/2 left-[72%] h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e8a33d]/55" />
        <div className="pointer-events-none absolute top-1/2 left-[72%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d9622b]/45" />

        <div className="relative mx-auto grid max-w-[1360px] items-center gap-16 px-6 py-24 lg:grid-cols-[1.15fr_0.85fr] lg:px-10 lg:py-32">
          <div>
            <p className="text-[13px] font-bold tracking-[0.32em] text-[#a63d1f] uppercase">A Kiwi whodunnit · Starring your guests</p>
            <h1 style={{ ...display, ...retroShadow }} className="mt-6 text-[17vw] leading-[0.95] text-[#3b2416] lg:text-[8.5rem]">
              <Words text="Murder," />
              <br />
              <span className="text-[#f6e7c8]" style={{ WebkitTextStroke: "3px #3b2416" }}>
                <Words text="she printed." delay={150} />
              </span>
            </h1>
            <p className="mt-10 max-w-lg text-xl leading-relaxed">
              A groovy, personalised murder mystery party written around the people at your table. Their names, faces and family legends, bound into one thrilling night.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <a href="#rp-shelf" className="rounded-full bg-[#3b2416] px-9 py-4 text-lg font-bold text-[#f6e7c8] shadow-[0_7px_0_#a63d1f] transition hover:translate-y-1 hover:shadow-[0_3px_0_#a63d1f]">
                Pick a paperback
              </a>
              <a href="/sample/sample-kit.pdf" className="text-lg font-bold underline decoration-[#d9622b] decoration-[3px] underline-offset-[6px] hover:text-[#a63d1f]">Read a free chapter</a>
            </div>
          </div>

          <div className="relative mx-auto" style={{ transform: "translate(calc(var(--px, 0) * -18px), calc(var(--py, 0) * -18px))" }}>
            <Book title="The Rose Garden Affair" image="/images/portrait-aunty-sue.jpg" alt="Aunty Sue on a retro paperback cover" colour="#3b2416" no={3} w="w-[300px] sm:w-[340px]" />
            <div className="absolute -right-14 -bottom-10 flex h-36 w-36 items-center justify-center rounded-full bg-[#a63d1f] text-center text-[#f6e7c8] shadow-[4px_4px_0_#3b2416]">
              <svg viewBox="0 0 100 100" className="fx-spin absolute inset-0" style={{ ["--speed" as string]: "24s" }} aria-hidden="true">
                <defs>
                  <path id="rp-ring" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                </defs>
                <text fontSize="9" fontWeight="700" letterSpacing="2.4" fill="#e8a33d">
                  <textPath href="#rp-ring">NEW · NEW · STARRING YOUR GUESTS · </textPath>
                </text>
              </svg>
              <span style={display} className="relative text-xl leading-none">only<br />$19.99</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Bookshelf ---------- */}
      <Wave fill="#3b2416" />
      <section id="rp-shelf" className="bg-[#3b2416] pt-16 pb-28 text-[#f6e7c8]">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="text-center">
            <p className="text-[13px] font-bold tracking-[0.32em] text-[#e8a33d] uppercase">Collect all four</p>
            <h2 style={{ ...display, textShadow: "4px 4px 0 #a63d1f" }} className="mt-3 text-6xl text-[#e8a33d] sm:text-8xl">
              <Words text="The complete series" />
            </h2>
          </div>
          <div className="relative mt-20">
            <div className="grid grid-cols-2 justify-items-center gap-x-6 gap-y-16 lg:grid-cols-4">
              {stories.map((s, i) => (
                <Link key={s.id} href={`/stories/${s.id}`} data-fx="up" style={{ ["--d" as string]: `${i * 120}ms` }} className="group flex flex-col items-center">
                  <Book title={s.title} image={s.image} alt={s.alt} colour={COVERS[i]} no={i + 1} w="w-[150px] sm:w-[210px]" />
                  <div className="mt-8 max-w-[240px] text-center">
                    <p className="text-[11px] font-bold tracking-[0.2em] text-[#e8a33d] uppercase">{s.eyebrow}</p>
                    <p className="mt-2 text-sm leading-relaxed text-[#f6e7c8]/80">{s.tagline}</p>
                    <p className="mt-3 inline-block rounded-full border-2 border-[#e8a33d] px-4 py-1 text-xs font-bold tracking-wide text-[#e8a33d] uppercase transition group-hover:bg-[#e8a33d] group-hover:text-[#3b2416]">
                      {s.guests} · Read it →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            {/* wooden shelf */}
            <div className="pointer-events-none absolute top-[calc(50%-6.5rem)] right-0 left-0 hidden h-5 rounded-sm bg-gradient-to-b from-[#7a4b2a] to-[#4a2c18] shadow-[0_14px_20px_-6px_rgba(0,0,0,0.6)] lg:top-[calc(0px+min(315px,100%))] lg:block" />
          </div>
        </div>
      </section>
      <Wave fill="#3b2416" flip />

      {/* ---------- Chapters ---------- */}
      <section id="rp-how" className="py-28">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <h2 style={{ ...display, ...retroShadow }} className="text-6xl sm:text-8xl">
            <Words text="How it works" />
          </h2>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.n} data-fx="up" style={{ ["--d" as string]: `${i * 140}ms` }}>
                <div className="group relative h-full overflow-hidden rounded-[2.5rem] p-9 transition duration-500 hover:-translate-y-2 hover:rotate-[-1deg]" style={{ background: STRIPES[i], color: i === 0 ? "#3b2416" : "#f6e7c8" }}>
                  <span className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full border-[18px] border-current opacity-15 transition duration-700 group-hover:scale-125" />
                  <p className="text-[12px] font-bold tracking-[0.3em] uppercase opacity-80">Chapter {["one", "two", "three"][i]}</p>
                  <p style={display} className="mt-4 text-8xl leading-none">{i + 1}</p>
                  <h3 style={display} className="mt-6 text-3xl">{s.title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed opacity-90">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Contents ---------- */}
      <section className="bg-[#efd9ad] py-28">
        <div className="mx-auto grid max-w-[1360px] items-center gap-16 px-6 lg:grid-cols-2 lg:px-10">
          <div className="relative">
            <div data-fx="clip" className="relative aspect-[4/3] overflow-hidden rounded-[2.5rem] border-[6px] border-[#3b2416]">
              <Image src="/images/kit-flatlay.jpg" alt="Printed murder mystery kit" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover sepia-[0.2] saturate-[1.1]" />
            </div>
            <div className="fx-float absolute -bottom-8 -left-6 rotate-[-6deg] rounded-2xl bg-[#7a8a3a] px-6 py-4 text-[#f6e7c8] shadow-[5px_5px_0_#3b2416]" style={{ ["--r" as string]: "-8deg" }}>
              <p style={display} className="text-2xl">Print at home!</p>
            </div>
          </div>
          <div className="rounded-sm bg-[#fbf3df] p-10 shadow-[10px_10px_0_#3b2416]">
            <p className="text-center text-[12px] font-bold tracking-[0.32em] text-[#a63d1f] uppercase">Contents</p>
            <h2 style={display} className="mt-2 text-center text-5xl">Inside the cover</h2>
            <ul className="mt-10">
              {KIT_PIECES.map((k, i) => (
                <li key={k.title} className="group py-2.5">
                  <div className="flex items-baseline gap-3">
                    <span className="text-[12px] font-bold text-[#a63d1f]">{["I", "II", "III", "IV", "V", "VI"][i]}.</span>
                    <span className="font-bold transition group-hover:text-[#d9622b]">{k.title}</span>
                    <span className="flex-1 translate-y-[-4px] border-b-2 border-dotted border-[#3b2416]/40" />
                    <span className="text-[13px] font-semibold">{i * 6 + 3}</span>
                  </div>
                  <p className="mt-1 pl-8 text-[13px] text-[#3b2416]/65 italic">{k.detail}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {FEATURES.map((f) => (
                <span key={f.title} className="rounded-full border-2 border-[#3b2416] px-3 py-1 text-[11px] font-bold">{f.title}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Price tags ---------- */}
      <section id="rp-price" className="py-28">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 style={{ ...display, ...retroShadow }} className="text-6xl sm:text-8xl">
            <Words text="Far out prices" />
          </h2>
          <div className="mt-20 grid gap-14 md:grid-cols-2">
            {[
              { g: "6 to 10 guests", p: PRICING.standardLabel, bg: "#e8a33d", fg: "#3b2416", r: "-4deg" },
              { g: "11 to 16 guests", p: PRICING.largeLabel, bg: "#a63d1f", fg: "#f6e7c8", r: "3deg" },
            ].map((x, i) => (
              <div key={x.g} data-fx="up" style={{ ["--d" as string]: `${i * 150}ms` }}>
                <div className="relative mx-auto max-w-sm transition duration-500 hover:rotate-0" style={{ transform: `rotate(${x.r})` }}>
                  <div className="relative rounded-[2rem] px-8 pt-16 pb-10 shadow-[8px_8px_0_#3b2416]" style={{ background: x.bg, color: x.fg }}>
                    <span className="absolute top-5 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full border-4 border-[#3b2416] bg-[#f6e7c8]" />
                    <p className="text-[13px] font-bold tracking-[0.3em] uppercase">{x.g}</p>
                    <p style={display} className="mt-4 text-[3.4rem] leading-none whitespace-nowrap">{x.p}</p>
                    <p className="mt-2 text-sm font-semibold opacity-80">per party · print unlimited copies</p>
                    <a href="#rp-shelf" className="mt-8 inline-block rounded-full bg-[#3b2416] px-8 py-3 font-bold text-[#f6e7c8] transition hover:scale-105">Pick a story</a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="pb-28">
        <div className="mx-auto max-w-3xl px-6">
          <h2 style={display} className="text-6xl">Burning questions</h2>
          <div className="mt-10 space-y-4">
            {FAQ.map((f, i) => (
              <details key={f.q} className="group overflow-hidden rounded-[1.75rem] border-[3px] border-[#3b2416] bg-[#fbf3df] transition open:shadow-[6px_6px_0_#3b2416]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-7 py-5 text-lg font-bold">
                  <span className="flex items-center gap-4">
                    <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: STRIPES[i % 4] }} />
                    {f.q}
                  </span>
                  <span style={display} className="text-2xl text-[#d9622b] transition duration-500 group-open:rotate-[135deg]">+</span>
                </summary>
                <p className="px-7 pb-6 pl-[3.75rem] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <Stripes thick="h-4" />
      <footer className="bg-[#3b2416] pt-20 pb-24 text-center text-[#f6e7c8]">
        <p style={{ ...display, textShadow: "5px 5px 0 #d9622b, 10px 10px 0 #a63d1f" }} className="text-[22vw] leading-none text-[#e8a33d] lg:text-[13rem]">
          The End?
        </p>
        <div className="mx-auto mt-12 flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 text-sm lg:px-10">
          <span style={display} className="text-2xl text-[#e8a33d]">Cast of Suspects</span>
          <span>Printed in Aotearoa New Zealand · All suspects fictional</span>
        </div>
      </footer>
    </div>
  );
}
