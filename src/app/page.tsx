import Image from "next/image";
import Link from "next/link";
import { ENGINES } from "@/lib/engines";
import { getStoryArt } from "@/lib/story-art";

const STEPS = [
  {
    n: "01",
    title: "Pick a story",
    text: "A stormy bach, a backyard Christmas, a glamorous vineyard or a snowed-in ski lodge. Every one is an original mystery with a clue trail that always works.",
  },
  {
    n: "02",
    title: "Tell us about your guests",
    text: "Names, photos, jobs, hobbies and the in-jokes only your family gets. Change the venue, the victim, the dress code and even who the killer is.",
  },
  {
    n: "03",
    title: "Print and play",
    text: "Your kit is written for your guests and emailed in minutes: invitations, character booklets, evidence, a newspaper starring your guests, and a host guide.",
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
  { num: "IV", title: "Make it yours", text: "Rename the bach or venue, the victim and the town, add the family pet and what's for dinner, and choose the tone: cosy, classic or spooky." },
  { num: "V", title: "Fair and solvable", text: "Each story is built on a fixed clue trail that we check for every guest count. Sharp guests can genuinely work it out." },
  { num: "VI", title: "Instant and printable", text: "A PDF kit in your inbox within minutes of ordering. Print at home, in colour or black and white." },
];

const FAQ = [
  { q: "How many people can play?", a: "Each story works for 6 to 16 guests. With 6, everyone is a main suspect. Extra guests get fun smaller roles with their own secrets and clues." },
  { q: "How long does a game take?", a: "About 2 to 2.5 hours, including arrivals and the big reveal. It fits nicely around dinner." },
  { q: "Is it gory or scary?", a: "No. The stories are funny and cosy, rated 16+. Even the spooky tone is candlelight and creaky floorboards, not gore." },
  { q: "Does the host get to play?", a: "The host runs the night as the detective or narrator, and knows the solution. Everyone else plays a suspect." },
  { q: "Can I choose who the killer is?", a: "Yes. Pick a guest, or let us choose at random. You can also protect guests (like the birthday person) from being the killer." },
  { q: "What do you do with our photos?", a: "We only use them to make your kit. Photos and guest details are deleted automatically 30 days after your party. See our privacy policy." },
  { q: "Is it printed and posted?", a: "Not yet. You get a printable PDF kit by email, so it's ready the same day." },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="velvet-surface relative overflow-hidden text-paper">
        <div className="pointer-events-none absolute inset-0 opacity-[0.11]">
          <Image
            src="/images/kit-flatlay.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-plum-deeper via-plum-dark/85 to-plum-dark/70" />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:py-24">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] text-gold-light uppercase">
              Personalised murder mystery party kits · Aotearoa NZ
            </p>
            <h1 className="mt-4 font-display text-5xl leading-[1.06] tracking-[-0.015em] text-paper sm:text-6xl">
              Starring your family. Written in minutes.
            </h1>
            <p className="mt-6 max-w-xl font-serif text-lg leading-relaxed text-paper/85 sm:text-xl">
              A murder mystery written around your real guests — their names, faces, jobs and the in-jokes only your crowd understands. Pick a story, tell us about everyone, and print your kit tonight.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="#stories" className="btn-gold">
                Choose a story
              </Link>
              <Link href="#how" className="btn-ghost-light">
                How it works
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-paper/75">
              <a
                href="/sample/sample-kit.pdf"
                target="_blank"
                className="font-bold text-gold-light underline decoration-gold-light/45 underline-offset-4 transition hover:text-paper"
              >
                Download a free sample kit (PDF)
              </a>
              <span aria-hidden="true" className="text-paper/30">
                ·
              </span>
              <span>6 to 16 guests · From NZ$79</span>
            </div>
          </div>

          {/* Layered physical kit composition */}
          <div className="group relative mx-auto w-full max-w-md py-6 lg:max-w-none">
            {/* Back-left: Mini newspaper clipping */}
            <div className="pointer-events-none absolute -top-1 left-0 hidden w-56 -rotate-6 rounded-md border border-line/90 bg-[#f3ead8] p-4 text-ink shadow-xl transition duration-500 group-hover:-translate-x-2 group-hover:-rotate-8 sm:block">
              <p className="border-b-2 border-ink pb-1 text-center font-serif text-[10px] font-bold tracking-[0.18em] uppercase">
                The Pūkeko Bay Chronicle
              </p>
              <p className="mt-2 font-display text-sm leading-tight text-plum-dark">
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
                  CS
                </span>
              </div>
            </div>

            {/* Front center: Aunty Sue character booklet with portrait */}
            <div className="relative z-10 mx-auto max-w-sm rotate-1 rounded-lg border border-line bg-paper p-6 text-ink shadow-[0_28px_60px_-15px_rgba(0,0,0,0.65)] transition duration-500 group-hover:rotate-0">
              <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">Character booklet</p>
                  <p className="mt-1.5 font-display text-2xl leading-tight text-plum sm:text-3xl">
                    Aunty Sue Brightwater
                  </p>
                  <p className="mt-1 font-serif text-sm italic text-plum/85">
                    Prize rose grower. Grammar police. Suspect.
                  </p>
                </div>
                <div className="relative h-20 w-20 shrink-0 -rotate-2 overflow-hidden rounded border-2 border-white bg-paper-deep shadow-md ring-1 ring-line">
                  <Image
                    src="/images/portrait-aunty-sue.jpg"
                    alt="Portrait of Aunty Sue smiling in her rose garden with gardening secateurs"
                    fill
                    sizes="80px"
                    preload
                    fetchPriority="high"
                    className="object-cover"
                  />
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink/85">
                You and Des have feuded over the pōhutukawa for years, and everyone heard you threaten his precious charter boat with your secateurs...
              </p>
              <div className="mt-4 rounded-md border border-gold/25 bg-plum-dark p-3.5 text-sm text-paper">
                <span className="font-bold text-gold-light">Keep secret:</span> you were not where you said you were at 8:31 pm.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Choose Your Story — Illustrated 2x2 Editorial Gallery */}
      <section id="stories" className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
        <div className="max-w-2xl">
          <p className="ornament-rule">The collection</p>
          <h2 className="mt-3 font-display text-4xl tracking-[-0.01em] text-plum sm:text-5xl">Choose your story</h2>
          <p className="mt-3 text-lg text-muted">
            Four original whodunnits, each set somewhere a Kiwi crowd will recognise straight away. Every story adapts to 6 to 16 guests.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {ENGINES.map((e) => {
            const art = getStoryArt(e.id);
            return (
              <Link
                key={e.id}
                href={`/stories/${e.id}`}
                className="bookplate group flex flex-col transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_45px_-16px_rgba(38,15,32,0.3)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-plum-dark">
                  <Image
                    src={art.image}
                    alt={art.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-plum-deeper/80 via-plum-deeper/25 to-transparent" />
                  <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-bold tracking-wider text-paper/95 uppercase sm:right-4 sm:bottom-3.5 sm:left-4 sm:text-xs">
                    <span className="whitespace-nowrap rounded bg-plum-deeper/75 px-2.5 py-1 text-gold-light backdrop-blur-xs">
                      {art.eyebrow}
                    </span>
                    <span className="whitespace-nowrap rounded bg-plum-deeper/75 px-2.5 py-1 backdrop-blur-xs">
                      {e.players.min}–{e.players.max} guests · {e.age_rating}
                    </span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="font-display text-3xl leading-tight text-plum transition group-hover:text-plum-dark">
                    {e.title}
                  </h3>
                  <p className="mt-3 flex-1 font-serif text-base leading-relaxed text-ink/85">{e.tagline}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-line/80 pt-4 text-sm">
                    <span className="text-muted">Dress code: {art.dressHint}</span>
                    <span className="shrink-0 pl-3 font-bold text-plum transition group-hover:translate-x-0.5">
                      See story →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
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
            <h2 className="mt-3 font-display text-4xl text-plum sm:text-5xl">How it works</h2>
            <ol className="mt-8 divide-y divide-line">
              {STEPS.map((s) => (
                <li key={s.n} className="grid grid-cols-[3.25rem_1fr] gap-4 py-6 first:pt-0 last:pb-0">
                  <span className="font-display text-4xl leading-none text-gold">{s.n}</span>
                  <div>
                    <h3 className="text-xl font-bold text-plum">{s.title}</h3>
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
                Print in colour or crisp black and white on ordinary A4 paper, pop the round clues into envelopes, and you&apos;re ready to host.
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
          <p className="ornament-rule">Why hosts love it</p>
          <h2 className="mt-3 font-display text-4xl text-plum sm:text-5xl">Better than a box off the shelf</h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-line bg-white/85 p-7 shadow-[0_8px_24px_-14px_rgba(31,25,35,0.16)] transition duration-200 hover:-translate-y-0.5 hover:border-gold/50"
            >
              <p className="font-serif text-sm font-bold tracking-[0.18em] text-gold">{f.num}</p>
              <h3 className="mt-2.5 text-lg font-bold text-plum">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Simple Pricing */}
      <section className="parchment-band border-y border-line/80 py-20">
        <div className="mx-auto max-w-5xl px-5 text-center">
          <p className="text-xs font-bold tracking-[0.22em] text-gold uppercase">One payment per party</p>
          <h2 className="mt-2 font-display text-4xl text-plum sm:text-5xl">Simple pricing</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            Every kit includes all character booklets, invitations, evidence cards, local newspaper, name tags and host guide. Print as many copies as you need.
          </p>
          <div className="mx-auto mt-10 grid max-w-2xl gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-paper p-8 text-left shadow-sm">
              <p className="text-xs font-bold tracking-[0.18em] text-gold uppercase">Standard party</p>
              <p className="mt-1 text-xl font-bold text-ink">6 to 10 guests</p>
              <p className="mt-4 font-display text-5xl text-plum">NZ$79</p>
              <p className="mt-3 text-sm text-muted">Six main suspects plus up to four optional guests, each with their own secret and clue.</p>
              <Link href="#stories" className="btn mt-6 w-full">
                Pick a story
              </Link>
            </div>
            <div className="rounded-xl border border-plum/35 bg-plum-dark p-8 text-left text-paper shadow-lg">
              <p className="text-xs font-bold tracking-[0.18em] text-gold-light uppercase">Big gathering</p>
              <p className="mt-1 text-xl font-bold text-paper">11 to 16 guests</p>
              <p className="mt-4 font-display text-5xl text-gold-light">NZ$99</p>
              <p className="mt-3 text-sm text-paper/75">Built for big family dinners and milestone birthdays — everyone gets a personalised role.</p>
              <Link href="#stories" className="btn-gold mt-6 w-full">
                Pick a story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-5 py-20 sm:py-24">
        <p className="ornament-rule">Common questions</p>
        <h2 className="mt-3 font-display text-4xl text-plum sm:text-5xl">Questions</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-ink transition hover:text-plum">
                <span>{f.q}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-lg leading-none text-gold transition duration-200 group-open:rotate-45 group-open:border-plum group-open:text-plum">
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
