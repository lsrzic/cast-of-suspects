import Image from "next/image";
import Link from "next/link";
import { FAQ, FEATURES, KIT_PIECES, PRICING, STEPS, getStories } from "./content";
import { Words } from "./fx";

/* OPTION 3 — PARTY POP
   Loud neo-brutalist party energy: kinetic type, floating stickers, horizontal card rail, group-chat FAQ.
   Fonts: Archivo Black (display), Space Grotesk (body).
   Palette: lemon #ffe14d, hot pink #ff5d8f, cobalt #2d4bff, mint #3ee0a1, ink #111, cream #fffaf0 */

const display = { fontFamily: "var(--font-archivo-black), sans-serif" };
const body = { fontFamily: "var(--font-space-grotesk), sans-serif" };
const ink = "border-[3px] border-[#111]";
const shadow = "shadow-[6px_6px_0_#111]";
const COLOURS = ["#ff5d8f", "#3ee0a1", "#2d4bff", "#ffe14d"];

function Starburst({ className = "", children, fill = "#3ee0a1" }: { className?: string; children: React.ReactNode; fill?: string }) {
  const pts = Array.from({ length: 28 }, (_, i) => {
    const r = i % 2 ? 40 : 50;
    const a = (i / 28) * Math.PI * 2;
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 100 100" className="fx-spin absolute inset-0 h-full w-full" style={{ ["--speed" as string]: "30s" }} aria-hidden="true">
        <polygon points={pts} fill={fill} stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <div className="relative flex h-full w-full flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

function Band({ text, bg, fg, rotate, reverse = false }: { text: string; bg: string; fg: string; rotate: string; reverse?: boolean }) {
  return (
    <div style={{ background: bg, color: fg, transform: `rotate(${rotate})` }} className="-mx-[5%] overflow-hidden border-y-[3px] border-[#111] py-4">
      <div className={`fx-marquee ${reverse ? "reverse" : ""}`} style={{ ["--speed" as string]: "35s" }}>
        {[0, 1].map((k) => (
          <span key={k} style={display} className="shrink-0 pr-8 text-3xl whitespace-nowrap uppercase sm:text-4xl">
            {Array(6).fill(text).join(" ✺ ")} ✺
          </span>
        ))}
      </div>
    </div>
  );
}

export default function PartyPop() {
  const stories = getStories();
  return (
    <div style={body} className="bg-[#fffaf0] text-[#111] selection:bg-[#ff5d8f]">
      {/* ---------- Nav ---------- */}
      <nav className="sticky top-0 z-40 border-b-[3px] border-[#111] bg-[#fffaf0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-3.5 lg:px-10">
          <span style={display} className="flex items-center gap-2.5 text-xl">
            <span className={`fx-wobble flex h-10 w-10 items-center justify-center rounded-full bg-[#ff5d8f] text-lg ${ink}`}>?</span>
            cast of suspects
          </span>
          <div className="hidden items-center gap-2 font-bold md:flex">
            {[
              ["Stories", "#pp-stories"],
              ["How it works", "#pp-how"],
              ["Pricing", "#pp-price"],
            ].map(([t, h]) => (
              <a key={t} href={h} className="rounded-full px-4 py-2 transition hover:bg-[#111] hover:text-[#ffe14d]">{t}</a>
            ))}
            <a href="#pp-stories" className={`ml-2 rounded-full bg-[#ffe14d] px-5 py-2 ${ink} shadow-[3px_3px_0_#111] transition hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none`}>Make my game ✦</a>
          </div>
        </div>
      </nav>

      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden border-b-[3px] border-[#111] bg-[#ffe14d]">
        <div className="mx-auto grid max-w-[1400px] items-center gap-10 px-5 pt-14 pb-24 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:px-10 lg:pt-20 lg:pb-32">
          <div className="relative">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-block -rotate-3 rounded-full bg-white px-4 py-1.5 text-sm font-bold ${ink} shadow-[3px_3px_0_#111]`}>🇳🇿 Made for Kiwi parties</span>
              <span className={`inline-block rotate-2 rounded-full bg-[#111] px-4 py-1.5 text-sm font-bold text-[#ffe14d] ${ink}`}>Ready tonight</span>
            </div>
            <h1 style={display} className="mt-8 text-[10.5vw] leading-[0.88] tracking-[-0.03em] uppercase lg:text-[5.6rem] xl:text-[6.2rem]">
              <span className="block whitespace-nowrap"><Words text="Your mates." /></span>
              <span className="block whitespace-nowrap text-[#2d4bff]"><Words text="Your aunties." delay={120} /></span>
              <span className="relative inline-block whitespace-nowrap">
                <span className="absolute inset-x-[-0.1em] bottom-[0.08em] h-[0.3em] -rotate-1 bg-[#ff5d8f]" />
                <span className="relative"><Words text="Your killer." delay={240} /></span>
              </span>
            </h1>
            <p className="mt-10 max-w-xl text-xl leading-snug font-medium sm:text-2xl">
              A murder mystery party written about your actual guests. Their faces, jobs and the in-jokes only your crew gets. Printable in minutes.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href="#pp-stories" className={`rounded-2xl bg-[#ff5d8f] px-8 py-5 text-xl font-bold ${ink} ${shadow} transition hover:translate-x-[6px] hover:translate-y-[6px] hover:shadow-none`}>Pick a story →</a>
              <a href="/sample/sample-kit.pdf" className={`rounded-2xl bg-white px-8 py-5 text-xl font-bold ${ink} ${shadow} transition hover:translate-x-[6px] hover:translate-y-[6px] hover:shadow-none`}>Free sample</a>
            </div>
          </div>

          {/* Sticker cluster */}
          <div className="relative mx-auto h-[560px] w-full max-w-[440px]">
            <div data-fx-tilt className="absolute top-8 left-4 w-[80%]">
              <div className={`rotate-[-4deg] rounded-[28px] bg-white p-4 ${ink} shadow-[12px_12px_0_#111]`}>
                <div className={`relative aspect-[4/5] overflow-hidden rounded-[18px] ${ink}`}>
                  <Image src="/images/portrait-aunty-sue.jpg" alt="Aunty Sue in her rose garden" fill sizes="340px" className="object-cover" preload />
                </div>
                <p style={display} className="mt-4 text-3xl">Aunty Sue</p>
                <p className="font-semibold">Rose grower · grammar police · <span className="rounded-md bg-[#ff5d8f] px-1.5">suspect</span></p>
              </div>
            </div>
            <Starburst className="fx-float absolute -top-2 right-0 h-36 w-36" fill="#3ee0a1">
              <span style={display} className="text-3xl leading-none">~$2</span>
              <span className="text-xs font-bold">per guest</span>
            </Starburst>
            <div className="fx-float absolute right-[-24px] bottom-0 max-w-[220px]" style={{ ["--d" as string]: "-2s", ["--r" as string]: "-3deg" }}>
              <div className={`rounded-3xl rounded-br-md bg-[#2d4bff] px-5 py-4 text-white ${ink} ${shadow}`}>
                <p className="text-sm font-bold">🤫 Secret: she wasn&apos;t in the garden at 8:31 pm</p>
              </div>
            </div>
            <span className="fx-float absolute bottom-0 left-0 text-6xl" style={{ ["--d" as string]: "-1s" }}>🕵️</span>
            <span className="fx-float absolute top-[42%] -left-10 text-5xl" style={{ ["--d" as string]: "-3s" }}>🥂</span>
          </div>
        </div>
      </section>

      {/* ---------- Crossing bands ---------- */}
      <div className="relative z-10 -mt-6 overflow-hidden py-8">
        <Band text="Whodunnit? Your nan? The BBQ guy? Your flatmate?" bg="#111" fg="#ffe14d" rotate="-2deg" />
        <div className="-mt-4">
          <Band text="Personalised murder mystery parties" bg="#ff5d8f" fg="#111" rotate="1.5deg" reverse />
        </div>
      </div>

      {/* ---------- Stories rail ---------- */}
      <section id="pp-stories" className="py-24">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-end justify-between gap-6 px-5 lg:px-10">
          <h2 style={display} className="text-6xl leading-[0.9] uppercase sm:text-8xl">
            <Words text="Pick your party" />
          </h2>
          <p className="max-w-sm text-lg font-medium">Four Kiwi stories, all built for 6 to 16 guests. Scroll sideways to see them all →</p>
        </div>
        <div className="mt-14 flex snap-x snap-mandatory gap-8 overflow-x-auto px-5 pt-8 pb-12 [scrollbar-width:none] lg:px-10">
          {stories.map((s, i) => (
            <Link
              key={s.id}
              href={`/stories/${s.id}`}
              className={`group relative w-[82vw] shrink-0 snap-start rounded-[32px] p-5 sm:w-[500px] ${ink} ${shadow} transition duration-300 hover:-translate-y-2 hover:rotate-[-1.5deg] hover:shadow-[12px_12px_0_#111]`}
              style={{ background: COLOURS[i], color: i === 2 ? "#fff" : "#111" }}
            >
              <span style={display} className="absolute -top-6 right-6 z-10 flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-[#111] bg-white text-2xl text-[#111] transition group-hover:rotate-12">
                {i + 1}
              </span>
              <div className={`relative aspect-[4/3] overflow-hidden rounded-[22px] ${ink}`}>
                <Image src={s.image} alt={s.alt} fill sizes="500px" className="object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold text-[#111]">
                <span className="rounded-full border-2 border-[#111] bg-white px-3 py-1">{s.eyebrow}</span>
                <span className="rounded-full border-2 border-[#111] bg-white px-3 py-1">{s.guests}</span>
                <span className="rounded-full border-2 border-[#111] bg-white px-3 py-1">{s.age}</span>
              </div>
              <h3 style={display} className="mt-4 text-4xl leading-[0.95] uppercase">{s.title}</h3>
              <p className="mt-3 text-lg font-medium">{s.tagline}</p>
              <p style={display} className="mt-5 text-lg uppercase">Let&apos;s play <span className="inline-block transition group-hover:translate-x-2">→</span></p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- How ---------- */}
      <section id="pp-how" className="border-y-[3px] border-[#111] bg-[#2d4bff] pt-28 pb-40 text-white">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
          <h2 style={display} className="text-6xl uppercase sm:text-8xl">
            <Words text="Easy as 1, 2, 3" />
          </h2>
          <div className="mt-20 grid gap-14 md:grid-cols-3 md:gap-10">
            {STEPS.map((s, i) => (
              <div key={s.n} data-fx="up" style={{ ["--d" as string]: `${i * 140}ms` }} className={i === 1 ? "md:translate-y-10" : i === 2 ? "md:translate-y-20" : ""}>
                <div className={`relative rounded-[28px] bg-white p-8 pt-16 text-[#111] ${ink} shadow-[8px_8px_0_#111] transition duration-300 hover:-rotate-2`}>
                  <span style={{ ...display, background: COLOURS[(i + 3) % 4] }} className={`absolute -top-10 left-6 flex h-20 w-20 items-center justify-center rounded-full text-4xl ${ink}`}>
                    {i + 1}
                  </span>
                  <h3 style={display} className="text-3xl uppercase">{s.title}</h3>
                  <p className="mt-3 text-lg font-medium">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Kit ---------- */}
      <section className="mx-auto max-w-[1400px] px-5 py-32 lg:px-10">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div className="relative">
            <div data-fx-tilt>
              <div className={`relative aspect-[4/3] overflow-hidden rounded-[32px] ${ink} shadow-[14px_14px_0_#ff5d8f]`}>
                <Image src="/images/kit-flatlay.jpg" alt="Printed murder mystery kit" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
              </div>
            </div>
            <Starburst className="absolute -right-4 -bottom-12 h-40 w-40" fill="#ffe14d">
              <span style={display} className="text-xl leading-none uppercase">Print<br />at home</span>
            </Starburst>
          </div>
          <div>
            <h2 style={display} className="text-6xl leading-[0.9] uppercase sm:text-7xl">
              <Words text="What's in the box*" />
            </h2>
            <p className="mt-3 font-semibold">*It&apos;s a PDF. Way cheaper than a box. Way more about your mates.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              {KIT_PIECES.map((k, i) => (
                <span key={k.title} data-fx="scale" style={{ ["--d" as string]: `${i * 80}ms` }}>
                  <span style={{ background: COLOURS[i % 4], color: i % 4 === 2 ? "#fff" : "#111" }} className={`fx-wobble inline-block cursor-default rounded-full px-5 py-3 text-lg font-bold ${ink} shadow-[3px_3px_0_#111]`}>
                    {k.title}
                  </span>
                </span>
              ))}
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <li key={f.title} className="border-t-[3px] border-[#111] pt-3">
                  <p style={display} className="uppercase">{f.title}</p>
                  <p className="mt-1 font-medium">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- Pricing tickets ---------- */}
      <section id="pp-price" className="border-y-[3px] border-[#111] bg-[#ff5d8f] py-28">
        <div className="mx-auto max-w-5xl px-5 text-center">
          <h2 style={display} className="text-6xl uppercase sm:text-8xl">
            <Words text="One price. Whole party." />
          </h2>
          <div className="mt-16 grid gap-10 md:grid-cols-2">
            {[
              { g: "6–10 guests", p: PRICING.standardLabel, bg: "#fffaf0", r: "-2deg" },
              { g: "11–16 guests", p: PRICING.largeLabel, bg: "#ffe14d", r: "2deg" },
            ].map((x, i) => (
              <div key={x.g} data-fx="up" style={{ ["--d" as string]: `${i * 150}ms` }}>
                <div style={{ transform: `rotate(${x.r})` }} className="relative transition duration-300 hover:rotate-0">
                  <div style={{ background: x.bg }} className="rounded-[24px] border-[3px] border-[#111] p-10 shadow-[8px_8px_0_#111]">
                    <p style={display} className="text-sm tracking-[0.3em] uppercase">Admit</p>
                    <p style={display} className="mt-1 text-3xl uppercase">{x.g}</p>
                    <div className="my-6 border-t-[3px] border-dashed border-[#111]" />
                    <p style={display} className="text-7xl">{x.p}</p>
                    <a href="#pp-stories" className="mt-8 block rounded-xl bg-[#111] py-4 text-lg font-bold text-white transition hover:bg-[#2d4bff]">Let&apos;s go →</a>
                  </div>
                  {/* ticket notches */}
                  <span className="absolute top-[42%] -left-4 h-8 w-8 rounded-full border-[3px] border-[#111] bg-[#ff5d8f] [clip-path:inset(0_0_0_50%)]" />
                  <span className="absolute top-[42%] -right-4 h-8 w-8 rounded-full border-[3px] border-[#111] bg-[#ff5d8f] [clip-path:inset(0_50%_0_0)]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FAQ as group chat ---------- */}
      <section className="mx-auto max-w-3xl px-5 py-28">
        <h2 style={display} className="text-6xl uppercase">Questions?</h2>
        <div className={`mt-10 overflow-hidden rounded-[32px] bg-white ${ink} ${shadow}`}>
          <div className="flex items-center gap-3 border-b-[3px] border-[#111] bg-[#3ee0a1] px-6 py-4">
            <span className="flex -space-x-2">
              {["🕵️", "🥧", "🍷"].map((e) => (
                <span key={e} className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111] bg-white">{e}</span>
              ))}
            </span>
            <p style={display}>The Suspects group chat</p>
          </div>
          <div className="space-y-5 p-6">
            {FAQ.map((f, i) => (
              <div key={f.q} data-fx="up" style={{ ["--d" as string]: `${i * 60}ms` }} className="space-y-3">
                <div className="flex justify-end">
                  <p className="max-w-[80%] rounded-3xl rounded-br-md bg-[#2d4bff] px-5 py-3 font-semibold text-white">{f.q}</p>
                </div>
                <div className="flex items-end gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#111] bg-[#ffe14d] text-[11px] font-bold">CS</span>
                  <p className="max-w-[80%] rounded-3xl rounded-bl-md bg-[#f1eee6] px-5 py-3 font-medium">{f.a}</p>
                </div>
              </div>
            ))}
            <p className="text-center text-xs font-bold text-[#111]/40">Aunty Sue is typing…</p>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="overflow-hidden border-t-[3px] border-[#111] bg-[#111] pt-16 pb-24 text-white">
        <p style={display} className="flex justify-center text-[12vw] leading-none uppercase">
          {"WHODUNNIT?".split("").map((c, i) => (
            <span key={i} className="inline-block cursor-default transition duration-200 hover:-translate-y-4 hover:-rotate-6" style={{ color: COLOURS[i % 4] }}>
              {c}
            </span>
          ))}
        </p>
        <div className="mx-auto mt-10 flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 font-semibold lg:px-10">
          <span style={display} className="text-xl text-[#ffe14d]">cast of suspects</span>
          <span>Made with ❤ (and a little poison) in Aotearoa</span>
        </div>
      </footer>
    </div>
  );
}
