import Image from "next/image";
import { FAQ, KIT_PIECES, PRICING, STEPS, getStories } from "./content";
import { HoverImageList, Words } from "./fx";

/* OPTION 4 — QUIET LUXE
   Calm, high-end editorial minimalism. Oversized serif, inline image chips, a hover-image story index,
   sticky process column and a full-width wordmark.
   Fonts: Instrument Serif (display), Inter (body).
   Palette: bone #f4f1eb, ink #121212, oxblood #6b1e23, stone #c9c2b6 */

const serif = { fontFamily: "var(--font-instrument-serif), Georgia, serif" };
const sans = { fontFamily: "var(--font-inter), system-ui, sans-serif" };

function Chip({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="relative mx-[0.12em] inline-block h-[0.78em] w-[1.6em] translate-y-[0.06em] overflow-hidden rounded-full align-baseline">
      <Image src={src} alt={alt} fill sizes="120px" className="object-cover" />
    </span>
  );
}

function Label({ n, children, light = false }: { n: string; children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-4 text-[11px] tracking-[0.28em] uppercase ${light ? "text-white/50" : "text-[#121212]/50"}`}>
      <span>({n})</span>
      <span className={`h-px w-10 ${light ? "bg-white/30" : "bg-[#121212]/30"}`} />
      <span>{children}</span>
    </p>
  );
}

export default function QuietLuxe() {
  const stories = getStories();
  return (
    <div style={sans} className="bg-[#f4f1eb] text-[#121212] antialiased selection:bg-[#6b1e23] selection:text-white">
      {/* ---------- Nav ---------- */}
      <nav className="mx-auto grid max-w-[1500px] grid-cols-3 items-center px-6 py-7 text-[12px] tracking-[0.12em] lg:px-12">
        <span className="hidden text-[#121212]/55 md:block">Est. 2026 · Aotearoa</span>
        <span style={serif} className="col-span-2 text-2xl tracking-normal md:col-span-1 md:text-center">
          Cast <i>of</i> Suspects
        </span>
        <div className="hidden justify-end gap-9 uppercase md:flex">
          <a href="#ql-index" className="transition hover:text-[#6b1e23]">Stories</a>
          <a href="#ql-process" className="transition hover:text-[#6b1e23]">Process</a>
          <a href="#ql-price" className="transition hover:text-[#6b1e23]">Pricing</a>
        </div>
      </nav>

      {/* ---------- Hero ---------- */}
      <section className="mx-auto max-w-[1500px] px-6 pt-12 lg:px-12 lg:pt-20">
        <Label n="01">Personalised murder mystery evenings</Label>
        <h1 style={serif} className="mt-8 text-[15vw] leading-[0.86] tracking-[-0.035em] lg:text-[10.5vw]">
          <Words text="An evening" />
          <br />
          <span className="pl-[8vw]">
            <Words text="written about" delay={120} />
          </span>
          <br />
          <i className="text-[#6b1e23]">
            <Words text="your guests." delay={240} />
          </i>
        </h1>
        <div className="mt-14 grid gap-10 border-t border-[#121212]/15 pt-8 md:grid-cols-[1fr_1fr_auto] md:items-start">
          <p className="max-w-sm text-[15px] leading-relaxed text-[#121212]/65">
            For six to sixteen. Their names, their faces, their secrets, composed into a printed evening that arrives within minutes.
          </p>
          <p className="text-[13px] leading-relaxed text-[#121212]/50">
            From {PRICING.standardLabel}
            <br />
            Delivered by email · Printed at home
          </p>
          <div className="flex items-center gap-8">
            <a href="#ql-index" className="group relative inline-flex items-center gap-4 rounded-full bg-[#121212] py-2 pr-2 pl-7 text-[12px] tracking-[0.16em] text-[#f4f1eb] uppercase transition hover:bg-[#6b1e23]">
              Choose a story
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4f1eb] text-[#121212] transition duration-500 group-hover:rotate-[-45deg]">→</span>
            </a>
          </div>
        </div>
        <div data-fx="clip" className="relative mt-16 aspect-[16/8] overflow-hidden lg:aspect-[21/9]">
          <Image src="/images/dinner-party.jpg" alt="Guests around a candlelit dinner table with character booklets and sealed envelopes" fill sizes="100vw" className="object-cover" preload />
        </div>
        <div className="mt-4 flex justify-between text-[11px] tracking-[0.14em] text-[#121212]/45 uppercase">
          <span>Fig. 1 — The table, 8:31 pm</span>
          <span>Scroll</span>
        </div>
      </section>

      {/* ---------- Statement with inline image chips ---------- */}
      <section className="mx-auto max-w-[1500px] px-6 py-36 lg:px-12">
        <Label n="02">The idea</Label>
        <p data-fx="up" style={serif} className="mt-10 max-w-[18ch] text-[9vw] leading-[1.02] tracking-[-0.02em] lg:max-w-none lg:text-[5.2vw]">
          Every guest <Chip src="/images/portrait-aunty-sue.jpg" alt="Aunty Sue" /> becomes a suspect. Every in-joke becomes a{" "}
          <i className="text-[#6b1e23]">clue</i>. Every envelope <Chip src="/images/kit-flatlay.jpg" alt="Sealed envelopes" /> holds a twist, and the table{" "}
          <Chip src="/images/dinner-party.jpg" alt="Dinner guests" /> decides what happens next.
        </p>
      </section>

      {/* ---------- Story index ---------- */}
      <section id="ql-index" className="border-t border-[#121212]/15 py-28">
        <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Label n="03">The collection</Label>
            <p className="max-w-xs text-[13px] leading-relaxed text-[#121212]/55">Four stories, set in places you already know. Hover to preview; each adapts to 6–16 guests.</p>
          </div>
          <div className="mt-12 border-t border-[#121212]/15">
            <HoverImageList
              items={stories.map((s) => ({ href: `/stories/${s.id}`, title: s.title, meta: s.eyebrow, image: s.image, alt: s.alt }))}
              rowClass="group grid grid-cols-[3rem_1fr] items-baseline gap-4 border-b border-[#121212]/15 py-8 transition-opacity duration-500 md:grid-cols-[5rem_1fr_16rem]"
              titleClass="text-5xl leading-none tracking-[-0.02em] transition duration-500 group-hover:translate-x-4 group-hover:italic group-hover:text-[#6b1e23] sm:text-7xl lg:text-8xl"
              titleStyle={serif}
              metaClass="hidden text-[11px] tracking-[0.2em] text-[#121212]/50 uppercase first:block md:block md:text-right md:first:text-left"
            />
          </div>
          {/* mobile gallery */}
          <div className="mt-10 grid grid-cols-2 gap-3 lg:hidden">
            {stories.map((s) => (
              <div key={s.id} className="relative aspect-[3/4] overflow-hidden">
                <Image src={s.image} alt={s.alt} fill sizes="50vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Process (sticky) ---------- */}
      <section id="ql-process" className="bg-[#121212] py-32 text-[#f4f1eb]">
        <div className="mx-auto grid max-w-[1500px] gap-16 px-6 lg:grid-cols-[1fr_1.2fr] lg:px-12">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Label n="04" light>Process</Label>
            <h2 style={serif} className="mt-8 text-7xl leading-[0.95] tracking-[-0.02em] sm:text-8xl">
              <Words text="Three quiet" />
              <br />
              <i className="text-[#c99a9e]"><Words text="steps." delay={150} /></i>
            </h2>
          </div>
          <div>
            {STEPS.map((s, i) => (
              <div key={s.n} data-fx="up" style={{ ["--d" as string]: `${i * 100}ms` }} className="grid grid-cols-[5rem_1fr] gap-6 border-t border-white/15 py-14 first:border-t-0 first:pt-0">
                <span style={serif} className="text-6xl text-white/30 italic">{s.n}</span>
                <div>
                  <h3 style={serif} className="text-4xl">{s.title}</h3>
                  <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/55">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Kit ---------- */}
      <section className="py-32">
        <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
          <div className="grid gap-16 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div data-fx="clip" className="relative aspect-[5/4] overflow-hidden">
              <Image src="/images/kit-flatlay.jpg" alt="The printed kit laid out on a walnut table" fill sizes="(max-width:1024px) 100vw, 55vw" className="object-cover" />
            </div>
            <div>
              <Label n="05">In every kit</Label>
              <h2 style={serif} className="mt-8 text-6xl leading-[0.95] tracking-[-0.02em] sm:text-7xl">
                <Words text="Everything for the table." />
              </h2>
              <dl className="mt-12 border-t border-[#121212]/15">
                {KIT_PIECES.map((k) => (
                  <div key={k.title} className="group grid grid-cols-[1fr_1.3fr] gap-6 border-b border-[#121212]/15 py-4 text-[13px] transition hover:pl-3">
                    <dt className="font-medium transition group-hover:text-[#6b1e23]">{k.title}</dt>
                    <dd className="text-[#121212]/55">{k.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Pricing ---------- */}
      <section id="ql-price" className="border-t border-[#121212]/15 py-32">
        <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
          <Label n="06">Pricing</Label>
          <div className="mt-12 grid border-t border-[#121212]/15 md:grid-cols-2">
            {[
              { g: "Six to ten guests", p: PRICING.standardLabel, d: "Six principal roles and up to four supporting characters." },
              { g: "Eleven to sixteen guests", p: PRICING.largeLabel, d: "For larger gatherings. Every guest receives a personal role." },
            ].map((x, i) => (
              <div key={x.g} data-fx="up" style={{ ["--d" as string]: `${i * 120}ms` }} className={`group py-12 md:px-12 ${i === 0 ? "md:border-r md:border-[#121212]/15 md:pl-0" : ""}`}>
                <p className="text-[11px] tracking-[0.24em] text-[#121212]/50 uppercase">{x.g}</p>
                <p style={serif} className="mt-6 text-8xl tracking-[-0.03em] transition duration-500 group-hover:italic group-hover:text-[#6b1e23] lg:text-9xl">{x.p}</p>
                <p className="mt-6 max-w-xs text-[14px] text-[#121212]/55">{x.d}</p>
                <a href="#ql-index" className="mt-8 inline-block border-b border-[#121212] pb-1 text-[12px] tracking-[0.16em] uppercase">Select</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="pb-32">
        <div className="mx-auto grid max-w-[1500px] gap-12 px-6 lg:grid-cols-[1fr_2fr] lg:px-12">
          <div>
            <Label n="07">Questions</Label>
          </div>
          <div className="border-t border-[#121212]/15">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-[#121212]/15 py-7">
                <summary style={serif} className="flex cursor-pointer list-none items-center justify-between gap-6 text-3xl transition hover:text-[#6b1e23]">
                  {f.q}
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#121212]/25 font-sans text-base transition duration-500 group-open:rotate-45 group-open:bg-[#121212] group-open:text-white">+</span>
                </summary>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#121212]/60">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Footer wordmark ---------- */}
      <footer className="bg-[#6b1e23] pt-20 pb-24 text-[#f4f1eb]">
        <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <p style={serif} className="max-w-md text-4xl leading-tight">Begin with a story. <i>End with a confession.</i></p>
            <a href="#ql-index" className="rounded-full border border-white/40 px-7 py-3 text-[12px] tracking-[0.16em] uppercase transition hover:bg-white hover:text-[#6b1e23]">Choose a story</a>
          </div>
          <p style={serif} className="mt-20 text-[19vw] leading-[0.8] tracking-[-0.04em] whitespace-nowrap lg:text-[18.4vw] xl:text-[17.6rem]">
            Cast <i>of</i> Suspects
          </p>
          <div className="mt-8 flex flex-wrap justify-between gap-4 border-t border-white/20 pt-6 text-[11px] tracking-[0.16em] text-white/55 uppercase">
            <span>Aotearoa New Zealand</span>
            <span>© 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
