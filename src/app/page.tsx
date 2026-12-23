import Image from "next/image";
import Link from "next/link";
import { ENGINES } from "@/lib/engines";
import { getStoryArt } from "@/lib/story-art";
import { PRICING } from "@/lib/site";
import { homeGraphJsonLd } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";

const STEPS = [
  {
    n: "01",
    title: "Pick a Kiwi story",
    text: "A stormy bach at Pūkeko Bay, backyard Christmas cricket, a twilight vineyard toast or a snowed-in Southern Alps lodge. Every story has a tested clue trail that always works, and you can move any of them to your own setting.",
  },
  {
    n: "02",
    title: "Tell us about your guests",
    text: "Names, photos, jobs, hobbies and the in-jokes only your whānau or mates get. Rename the bach or venue, the victim, the dress code and even choose who the killer is.",
  },
  {
    n: "03",
    title: "Print and play tonight",
    text: "Your custom PDF kit is written for your guests and emailed within minutes: invitations, character booklets, round evidence, a local newspaper starring your guests, and a host guide.",
  },
];

const KIT_PIECES = [
  { title: "Character booklets", detail: "One for every guest, starring their photo, backstory, secrets and round-by-round cues." },
  { title: "Local newspaper front page", detail: "Breaking news and local gossip starring your real guests and your family in-jokes." },
  { title: "Evidence & vote envelopes", detail: "Round-by-round clues plus two group votes that open different twists without breaking the solution." },
  { title: "Personalised invitations", detail: "Ready to print or send ahead of the night with dress code, teaser and arrival details." },
  { title: "Host guide & sealed solution", detail: "Read-aloud scenes, a simple running order and the final reveal kept neatly at the back." },
  { title: "Name tags & accusation slips", detail: "Table-ready place cards with guest portraits and voting slips for the big finale." },
];

const FEATURES = [
  { num: "I", title: "Your guests are the suspects", text: "Every character is a playful version of a real guest, so the jokes land and nobody has to pretend to be a stranger." },
  { num: "II", title: "Their faces on everything", text: "Guest photos go on invitations, name tags, character booklets and the front page of the local newspaper." },
  { num: "III", title: "Vote on what happens next", text: "Twice a night the group votes on where to search. Each choice opens a different envelope, and the mystery always stays solvable." },
  { num: "IV", title: "Properly Aotearoa", text: "Set in familiar Kiwi places — baches, backyard pavlovas, vineyards and mountain lodges — or moved to your own setting, from the family bach to the local rugby club." },
  { num: "V", title: "Fair and solvable", text: "Each story is built on a fixed clue trail that we check for every guest count from 6 to 20. Sharp guests can genuinely work it out." },
  { num: "VI", title: "Instant and printable", text: "A ready-to-print A4 PDF kit arrives in your inbox within minutes of ordering. Print at home, in colour or black and white." },
];

const OWN_SETTING_EXAMPLES = [
  "Mum's 60th at the Raglan surf club",
  "The office Christmas do",
  "Prizegiving night at the rugby club",
  "A 70s disco in the garage",
];

const FAQ = [
  {
    q: "How much does a personalised murder mystery kit cost in New Zealand?",
    a: `${PRICING.onSale ? `During our ${PRICING.saleName}, a` : "A"} complete personalised PDF kit costs ${PRICING.singleLabel}${PRICING.onSale ? ` (normally ${PRICING.regularSingleLabel})` : ""} for any story and any party from 6 to 20 guests. Or get all ${PRICING.storyCount} stories for ${PRICING.bundleLabel}, each written for the same guests. One payment, unlimited home printing.`,
  },
  {
    q: "Can I change the kit after I've bought it?",
    a: "Yes, every kit is fully customisable. Before you pay you choose the guests, setting, victim, killer, dress code and party details. After you pay you can still edit any character name, bio, newspaper headline or party detail right on your kit page, then rebuild your PDFs as often as you like.",
  },
  {
    q: "How many people can play?",
    a: "Each story works for 6 to 20 guests, plus one host who runs the evening as the detective or narrator. With 6 guests everyone is a main suspect; extra guests get fun smaller roles with their own secrets and clues.",
  },
  {
    q: "How long does a game take?",
    a: "About 2 to 2.5 hours, including arrivals, dinner-table mingling and the big reveal. It fits neatly around a roast dinner or backyard BBQ.",
  },
  {
    q: "Is it gory or scary?",
    a: "No. The stories are warm, funny and cosy, rated 16+. Even the spooky tone is candlelight, rain on the tin roof and creaky floorboards — never gore.",
  },
  {
    q: "Does the host get to play?",
    a: "The host runs the night as the detective or narrator, reads the opening and round scenes aloud, and holds the sealed solution. Everyone else plays a suspect.",
  },
  {
    q: "Can I choose who the killer is?",
    a: "Yes. Pick a specific guest, or let us choose at random. You can also protect guests (such as the birthday person or teens) from being cast as the killer.",
  },
  {
    q: "Can we create our own story or set it somewhere else, like our own club or office?",
    a: "Yes. Pick the story you like best, then choose \"Move it to your own setting\" and describe your place and occasion: a surf club 60th, an office Christmas do, a 70s disco. We keep the tested plot, clues and solution, and rewrite the places, people and props to fit. It's included at no extra cost. You can't write a whole new plot from scratch, because the tested clue trail is what makes the mystery solvable.",
  },
  {
    q: "Can we play anywhere in New Zealand or overseas?",
    a: "Yes. Because it's delivered as a printable A4 PDF kit by email, you can print it at home anywhere in Aotearoa — from Auckland, Wellington and Christchurch to the family bach — or overseas.",
  },
  {
    q: "What do you do with our photos?",
    a: "We only use guest photos to build your PDF kit. Under the New Zealand Privacy Act 2020, all guest photos and personal details are deleted automatically 30 days after your party date.",
  },
];

function SilverFernAccent({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 20C5.5 13 9.5 6.8 18.5 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M6.4 16.5L3.5 14.8M8 13.4L5 11.4M10.2 10.6L7.4 8.4M13 8.1L10.7 5.8M15.8 6L14.2 3.8M8.6 15.8L11.6 16.6M10.5 12.6L13.6 13.1M13 9.8L16 10"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SampleBooklet() {
  return (
    <div className="group relative mx-auto w-full max-w-lg py-6">
      {/* Back-left: Mini newspaper clipping */}
      <div className="pointer-events-none absolute -top-1 left-0 hidden w-56 -rotate-6 rounded-md border border-line/90 bg-[#f3ead8] p-4 text-ink shadow-xl transition duration-500 group-hover:-translate-x-2 group-hover:-rotate-8 sm:block">
        <p className="border-b-2 border-ink pb-1 text-center font-serif text-[10px] font-bold tracking-[0.18em] uppercase">
          The Pūkeko Bay Chronicle
        </p>
        <p className="mt-2 font-display text-sm leading-tight text-pounamu-dark">
          STORM CUTS OFF BACH AFTER BOATSHED MYSTERY
        </p>
        <p className="mt-1.5 font-serif text-[11px] leading-snug text-muted">
          Locals baffled as prized secateurs go missing near the jetty just before dessert...
        </p>
      </div>

      {/* Back-right: Sealed evidence envelope */}
      <div className="pointer-events-none absolute right-0 -bottom-1 hidden w-52 rotate-6 rounded-md border border-[#b99c72] bg-[#d9c19b] p-4 text-[#3b2914] shadow-xl transition duration-500 group-hover:translate-x-2 group-hover:rotate-8 sm:block">
        <p className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-75">Evidence · Round 2</p>
        <p className="mt-1 font-serif text-sm font-bold">Open after the group vote</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[10px] italic opacity-75">Boatshed search</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-crimson font-display text-xs text-gold-light shadow-inner ring-2 ring-crimson/35">
            W?
          </span>
        </div>
      </div>

      {/* Front center: Aunty Sue character booklet with portrait */}
      <div className="relative z-10 mx-auto max-w-sm rotate-1 rounded-lg border border-line bg-paper p-4 text-ink shadow-[0_28px_60px_-15px_rgba(0,0,0,0.65)] transition duration-500 group-hover:rotate-0 sm:p-6">
        <div className="flex items-start justify-between gap-2 border-b border-line pb-4 sm:gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-crimson uppercase">Character booklet</p>
            <p className="mt-1.5 font-display text-xl leading-tight text-pounamu sm:text-3xl">
              Aunty Sue Brightwater
            </p>
            <p className="mt-1 font-serif text-sm italic text-pounamu/85">
              Prize rose grower. Grammar police. Suspect.
            </p>
          </div>
          <div className="relative size-14 shrink-0 -rotate-2 overflow-hidden rounded border-2 border-white bg-paper-deep shadow-md ring-1 ring-line sm:size-20">
            <Image
              src="/images/portrait-aunty-sue.jpg"
              alt="Portrait of Aunty Sue smiling in her rose garden with gardening secateurs"
              fill
              sizes="(min-width: 640px) 80px, 56px"
              className="object-cover"
            />
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink/85">
          You and Des have feuded over the pōhutukawa for years, and everyone heard you threaten his precious charter boat with your secateurs...
        </p>
        <div className="mt-4 rounded-md border border-gold/25 bg-pounamu-dark p-3.5 text-sm text-paper">
          <span className="font-bold text-gold-light">Keep secret:</span> you were not where you said you were at 8:31 pm.
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <JsonLd data={homeGraphJsonLd(STEPS, FAQ)} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-pounamu-deeper text-paper">
        <div className="relative aspect-4/3 sm:aspect-video lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[69%]">
          <Image
            src="/images/bach-mystery.webp"
            alt="Three dinner guests share a laugh as they open a sealed clue at a seaside bach."
            fill
            sizes="(min-width: 1024px) 69vw, 100vw"
            preload
            className="object-cover object-[75%_34%]"
          />
          <div className="absolute inset-0 bg-linear-to-t from-pounamu-deeper to-transparent to-36% lg:bg-linear-to-r lg:via-pounamu-deeper/85 lg:via-24% lg:to-46%" />
        </div>

        <div className="relative mx-auto -mt-6 max-w-6xl px-5 pb-10 sm:pb-14 lg:mt-0 lg:min-h-[34vw] lg:content-center lg:py-20">
          <div className="mx-auto max-w-xl lg:mx-0 lg:w-1/2">
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-gold-light uppercase">
              <SilverFernAccent className="h-4 w-4" />
              <span>
                <span className="hidden sm:inline">Aotearoa New Zealand · </span>
                Murder mystery party kits
              </span>
            </p>
            <h1 className="mt-3 font-display text-[clamp(1.75rem,9.7vw,3.75rem)] leading-[1.06] tracking-[-0.015em] lg:text-[min(4.8vw,3.75rem)]">
              Starring your family. <span className="block">Written in minutes.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-pretty text-paper/90 sm:mt-6 sm:text-lg lg:text-xl">
              A Kiwi murder mystery written around your real guests — their names, faces, jobs and the in-jokes only your crowd understands. Pick a story, tell us about everyone, and print your kit tonight.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <Link href="#stories" className="btn-gold max-sm:px-4!">
                Choose a story
              </Link>
              <Link href="#how" className="btn-ghost-light max-sm:px-4!">
                How it works
              </Link>
            </div>
            <p className="mt-5 max-w-xl text-sm text-paper/80">
              <span className="font-bold text-gold-light">New:</span> set it anywhere you like.{" "}
              <Link href="#your-own-setting" className="font-bold text-paper underline decoration-gold-light/60 underline-offset-4 transition hover:text-gold-light max-sm:block">
                Move any story to your own setting →
              </Link>
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-paper/80 sm:mt-7">
              <a
                href="/sample/sample-kit.pdf"
                target="_blank"
                className="font-bold text-gold-light underline decoration-gold-light/45 underline-offset-4 transition hover:text-paper"
              >
                Download a free sample kit (PDF)
              </a>
              <span aria-hidden="true" className="hidden text-paper/35 sm:inline">
                ·
              </span>
              <span>
                6 to 20 guests ·{" "}
                {PRICING.onSale ? (
                  <>
                    <s className="text-paper/60">{PRICING.regularSingleLabel}</s>{" "}
                    <strong className="text-gold-light">{PRICING.singleLabel}</strong> in our {PRICING.saleName}
                  </>
                ) : (
                  <>
                    From <strong className="text-paper">{PRICING.singleLabel}</strong>
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Choose Your Story — Illustrated 2x2 Editorial Gallery */}
      <section id="stories" className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
        <div className="max-w-2xl">
          <p className="ornament-rule">
            <SilverFernAccent className="h-3.5 w-3.5 shrink-0 text-pounamu" />
            <span>The Aotearoa collection</span>
          </p>
          <h2 className="mt-3 font-display text-4xl tracking-[-0.01em] text-pounamu sm:text-5xl">Choose your story</h2>
          <p className="mt-3 text-lg text-muted">
            Four original whodunnits set in places a Kiwi crowd recognises straight away — from a stormy coastal bach to backyard Christmas cricket. Every story adapts cleanly to 6 to 20 guests.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {ENGINES.map((e) => {
            const art = getStoryArt(e.id);
            return (
              <Link
                key={e.id}
                href={`/stories/${e.id}`}
                className="bookplate group flex flex-col transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_45px_-16px_rgba(15,41,33,0.3)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-pounamu-dark">
                  <Image
                    src={art.image}
                    alt={art.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-pounamu-deeper/85 via-pounamu-deeper/30 to-transparent" />
                  <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-bold tracking-wider text-paper/95 uppercase sm:right-4 sm:bottom-3.5 sm:left-4 sm:text-xs">
                    <span className="whitespace-nowrap rounded bg-pounamu-deeper/80 px-2.5 py-1 text-gold-light backdrop-blur-xs">
                      {art.eyebrow}
                    </span>
                    <span className="whitespace-nowrap rounded bg-pounamu-deeper/80 px-2.5 py-1 backdrop-blur-xs">
                      {e.players.min}–{e.players.max} guests · {e.age_rating}
                    </span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="font-display text-3xl leading-tight text-pounamu transition group-hover:text-pounamu-dark">
                    {e.title}
                  </h3>
                  <p className="mt-3 flex-1 font-serif text-base leading-relaxed text-ink/85">{e.tagline}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-line/80 pt-4 text-sm">
                    <span className="text-muted">Dress code: {art.dressHint}</span>
                    <span className="shrink-0 pl-3 font-bold text-pounamu transition group-hover:translate-x-0.5">
                      See story →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Your own setting: any story, moved somewhere the customer describes */}
        <div
          id="your-own-setting"
          className="velvet-surface mt-10 scroll-mt-24 rounded-2xl border border-gold/30 text-paper shadow-[0_22px_45px_-20px_rgba(15,41,33,0.45)]"
        >
          <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-xs font-bold tracking-[0.22em] text-gold-light uppercase">Or set it anywhere · No extra cost</p>
              <h3 className="mt-3 font-display text-3xl leading-tight text-paper sm:text-4xl">Move any story to your own setting</h3>
              <p className="mt-4 max-w-xl font-serif text-lg leading-relaxed text-paper/85">
                Pick the story you like, then tell us where your party is and what it&apos;s for. We rewrite the places, props, character titles and clues to fit, and keep the tested plot and solution so the mystery still works.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {OWN_SETTING_EXAMPLES.map((ex) => (
                  <li key={ex} className="rounded-full border border-gold-light/35 bg-pounamu-deeper/60 px-3.5 py-1.5 font-serif text-sm italic text-paper/90">
                    &ldquo;{ex}&rdquo;
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-gold-light/20 bg-pounamu-deeper/70 p-5 sm:p-6">
              <p className="text-sm font-bold text-gold-light">Start with a story</p>
              <ul className="mt-3 divide-y divide-paper/10">
                {ENGINES.map((e) => (
                  <li key={e.id}>
                    <Link
                      href={`/stories/${e.id}/create?setting=own`}
                      className="group flex items-center justify-between gap-3 py-3 text-paper transition hover:text-gold-light"
                    >
                      <span className="font-display text-lg leading-tight">{e.title}</span>
                      <span className="shrink-0 text-sm font-bold text-gold-light transition group-hover:translate-x-0.5">Use my setting →</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works + Candlelit Dinner Party Feature */}
      <section id="how" className="parchment-band border-y border-line/80 py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <figure className="bookplate">
              <div className="relative aspect-[3/2] w-full overflow-hidden">
                <Image
                  src="/images/dinner-party.jpg"
                  alt="Friends and family laughing around a candlelit timber dining table holding cream character booklets and wax-sealed mystery envelopes"
                  fill
                  sizes="(max-width: 1024px) 100vw, 52vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="border-t border-line bg-paper px-5 py-3.5 font-serif text-sm italic text-muted">
                Two hours of dinner-table scheming, real guest portraits, and the kind of jokes only your crowd gets.
              </figcaption>
            </figure>
          </div>

          <div>
            <p className="ornament-rule">From idea to dinner table</p>
            <h2 className="mt-3 font-display text-4xl text-pounamu sm:text-5xl">How it works</h2>
            <ol className="mt-8 divide-y divide-line">
              {STEPS.map((s) => (
                <li key={s.n} className="grid grid-cols-[3.25rem_1fr] gap-4 py-6 first:pt-0 last:pb-0">
                  <span className="font-display text-4xl leading-none text-gold">{s.n}</span>
                  <div>
                    <h3 className="text-xl font-bold text-pounamu">{s.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Inside Every Kit — Flat-lay Visual Showcase */}
      <section id="whats-inside" className="velvet-surface py-20 text-paper sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.22em] text-gold-light uppercase">Ready to print at home</p>
              <h2 className="mt-3 font-display text-4xl text-paper sm:text-5xl">Everything on the table</h2>
              <p className="mt-3 font-serif text-lg text-paper/80">
                Print in colour or crisp black and white on ordinary A4 paper, pop the round clues into envelopes, and you&apos;re ready to host anywhere in New Zealand.
              </p>
            </div>
            <a href="/sample/sample-kit.pdf" target="_blank" className="btn-ghost-light">
              Preview sample kit (PDF)
            </a>
          </div>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="bookplate-dark">
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <Image
                  src="/images/kit-flatlay.jpg"
                  alt="Overhead flat-lay of a printed murder mystery kit on a warm walnut dining table with ivory character booklets, burgundy wax-sealed clue envelopes, brass magnifying glass, candlesticks and red wine"
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>
              <details className="border-t border-gold-light/25">
                <summary className="cursor-pointer px-5 py-4 text-sm font-bold text-gold-light hover:text-paper">
                  See a sample character booklet
                </summary>
                <div className="px-3 pb-4 sm:px-10 sm:py-5">
                  <SampleBooklet />
                </div>
              </details>
            </div>

            <ul className="space-y-4">
              {KIT_PIECES.map((piece) => (
                <li key={piece.title} className="border-b border-paper/12 pb-4 last:border-b-0 last:pb-0">
                  <p className="flex items-baseline gap-2.5 font-bold text-gold-light">
                    <span aria-hidden="true" className="text-xs">
                      ✦
                    </span>
                    <span className="text-paper">{piece.title}</span>
                  </p>
                  <p className="mt-1 pl-5 text-sm leading-relaxed text-paper/72">{piece.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Better than a box off the shelf */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
        <div className="max-w-2xl">
          <p className="ornament-rule">Why Kiwi hosts love it</p>
          <h2 className="mt-3 font-display text-4xl text-pounamu sm:text-5xl">Better than a box off the shelf</h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-line bg-white/85 p-7 shadow-[0_8px_24px_-14px_rgba(15,41,33,0.16)] transition duration-200 hover:-translate-y-0.5 hover:border-gold/55"
            >
              <p className="font-serif text-sm font-bold tracking-[0.18em] text-crimson">{f.num}</p>
              <h3 className="mt-2.5 text-lg font-bold text-pounamu">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="parchment-band scroll-mt-24 border-y border-line/80 py-20">
        <div className="mx-auto max-w-5xl px-5 text-center">
          {PRICING.onSale ? (
            <p className="inline-block rounded-full bg-crimson px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-paper uppercase">
              🎄 {PRICING.saleName} · Prices dropped for the festive season
            </p>
          ) : (
            <p className="text-xs font-bold tracking-[0.22em] text-crimson uppercase">One payment · Any party from 6 to 20 guests</p>
          )}
          <h2 className="mt-3 font-display text-4xl text-pounamu sm:text-5xl">
            {PRICING.onSale ? "Christmas just got cheaper" : "Simple Kiwi pricing"}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            One flat price for any party from 6 to 20 guests. Every kit is fully customisable: your guests, your setting, your victim, your
            killer, plus character booklets, invitations, evidence cards, a local newspaper, name tags and a host guide. Print as many copies as you need.
          </p>
          <div className="mx-auto mt-10 grid max-w-3xl gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-paper p-8 text-left shadow-sm">
              <p className="text-xs font-bold tracking-[0.18em] text-gold uppercase">One story</p>
              <p className="mt-1 text-xl font-bold text-ink">Pick your favourite</p>
              <p className="mt-4 flex items-baseline gap-3">
                <span className="font-display text-5xl text-pounamu">{PRICING.singleLabel}</span>
                {PRICING.onSale && (
                  <span className="text-lg text-muted">
                    <s>{PRICING.regularSingleLabel}</s>
                  </span>
                )}
              </p>
              {PRICING.onSale && <p className="mt-1 text-sm font-bold text-crimson">Half price for Christmas</p>}
              <p className="mt-3 text-sm text-muted">
                One fully personalised kit for 6 to 20 guests, in the story&apos;s own setting or moved to yours.
              </p>
              <Link href="#stories" className="btn mt-6 w-full">
                Pick a story
              </Link>
            </div>
            <div className="relative rounded-xl border border-pounamu/40 bg-pounamu-dark p-8 text-left text-paper shadow-lg">
              <span className="absolute -top-3 right-6 rounded-full bg-crimson px-3 py-1 text-xs font-bold tracking-wider text-paper uppercase">
                Best value
              </span>
              <p className="text-xs font-bold tracking-[0.18em] text-gold-light uppercase">The whole collection</p>
              <p className="mt-1 text-xl font-bold text-paper">All {PRICING.storyCount} murder mysteries</p>
              <p className="mt-4 font-display text-5xl text-gold-light">{PRICING.bundleLabel}</p>
              <p className="mt-1 text-sm font-bold text-gold-light">
                Save {PRICING.bundleSavingLabel} on buying all {PRICING.storyCount} separately ({PRICING.separateTotalLabel})
              </p>
              <p className="mt-3 text-sm text-paper/78">
                {ENGINES.map((e) => e.title).join(", ")}: a kit for every story, all starring the same guests. Christmas, New Year and
                every summer get-together sorted.
              </p>
              <Link href="#stories" className="btn-gold mt-6 w-full">
                Pick your first story
              </Link>
              <p className="mt-2 text-center text-xs text-paper/65">Choose &ldquo;All {PRICING.storyCount}&rdquo; at checkout.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-5 py-20 sm:py-24">
        <p className="ornament-rule">Common questions</p>
        <h2 className="mt-3 font-display text-4xl text-pounamu sm:text-5xl">Questions</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-ink transition hover:text-pounamu">
                <span>{f.q}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-lg leading-none text-gold transition duration-200 group-open:rotate-45 group-open:border-pounamu group-open:text-pounamu">
                  +
                </span>
              </summary>
              <p className="mt-3 pr-8 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
