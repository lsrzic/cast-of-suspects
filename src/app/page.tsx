import Link from "next/link";
import { ENGINES } from "@/lib/engines";

const STEPS = [
  { n: "1", title: "Pick a story", text: "A stormy bach, a glamorous vineyard or a snowed-in ski lodge. Every one is an original mystery with a clue trail that always works." },
  { n: "2", title: "Tell us about your guests", text: "Names, photos, jobs, hobbies and the in-jokes only your family gets. Change the venue, the victim, the dress code and even who the killer is." },
  { n: "3", title: "Print and play", text: "Your kit is written for your guests and emailed in minutes: invitations, character booklets, evidence, a newspaper starring your guests, and a host guide." },
];

const FEATURES = [
  { title: "Your guests are the suspects", text: "Every character is a playful version of a real guest, so the jokes land and nobody has to pretend to be a stranger." },
  { title: "Their faces on everything", text: "Guest photos go on invitations, name tags, character booklets and the front page of the local newspaper." },
  { title: "Vote on what happens next", text: "Twice a night the group votes on where to search. Each choice opens a different envelope, and the mystery always stays solvable." },
  { title: "Make it yours", text: "Rename the bach or venue, the victim and the town, add the family pet and what's for dinner, and choose the tone: cosy, classic or spooky." },
  { title: "Fair and solvable", text: "Each story is built on a fixed clue trail that we check for every guest count. Sharp guests can genuinely work it out." },
  { title: "Instant and printable", text: "A PDF kit in your inbox within minutes of ordering. Print at home, in colour or black and white." },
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
      <section className="bg-plum-dark text-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-bold tracking-widest text-gold uppercase">Murder mystery party games</p>
            <h1 className="font-display text-5xl leading-tight md:text-6xl">Starring your family. Written in minutes.</h1>
            <p className="mt-6 text-lg text-paper/85">
              A murder mystery written around your real guests: their names, faces, jobs and the in-jokes only you lot understand.
              Pick a story, tell us about everyone, and print your kit tonight.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#stories" className="btn bg-gold text-plum-dark hover:bg-paper">
                Choose a story
              </Link>
              <Link href="#how" className="inline-flex items-center justify-center rounded-md border border-paper/70 px-5 py-3 font-bold text-paper transition hover:bg-paper hover:text-plum">
                How it works
              </Link>
            </div>
            <p className="mt-4 text-sm">
              <a href="/sample/sample-kit.pdf" target="_blank" className="font-bold text-gold underline underline-offset-4 hover:text-paper">
                Download a free sample kit (PDF)
              </a>
            </p>
            <p className="mt-6 text-sm text-paper/70">From NZ$79 for up to 10 guests · NZ$99 for 11 to 16</p>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rotate-3 rounded-lg bg-paper p-6 text-ink shadow-2xl">
              <p className="text-xs font-bold tracking-widest text-gold uppercase">Character booklet</p>
              <p className="mt-2 font-display text-3xl text-plum">Aunty Sue Brightwater</p>
              <p className="mt-1 italic text-plum">Prize rose grower. Grammar police. Suspect.</p>
              <p className="mt-4 text-sm">
                You and Des have feuded over the pōhutukawa for years, and everyone heard you threaten his precious charter boat
                with your secateurs...
              </p>
              <div className="mt-4 rounded bg-plum-dark p-3 text-sm text-paper">Keep secret: you were not where you said you were at 8:31 pm.</div>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-4xl text-plum">How it works</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n}>
              <p className="font-display text-5xl text-gold">{s.n}</p>
              <h3 className="mt-2 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="stories" className="bg-white/60 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-4xl text-plum">Choose your story</h2>
          <p className="mt-2 text-muted">Original mysteries, each set somewhere a Kiwi crowd will recognise.</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ENGINES.map((e) => (
              <Link
                key={e.id}
                href={`/stories/${e.id}`}
                className="group flex flex-col rounded-lg border border-line bg-paper p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <p className="text-xs font-bold tracking-widest text-gold uppercase">{e.players.min}–{e.players.max} guests · {e.age_rating}</p>
                <h3 className="mt-2 font-display text-2xl text-plum">{e.title}</h3>
                <p className="mt-3 flex-1 text-muted">{e.tagline}</p>
                <span className="mt-6 font-bold text-plum group-hover:underline">See the story →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-4xl text-plum">Better than a box off the shelf</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 md:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-lg border border-line bg-white p-6">
              <h3 className="text-lg font-bold text-plum">{f.title}</h3>
              <p className="mt-2 text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-plum text-paper">
        <div className="mx-auto max-w-6xl px-5 py-16 text-center">
          <h2 className="font-display text-4xl">Simple pricing</h2>
          <div className="mx-auto mt-8 grid max-w-2xl gap-6 sm:grid-cols-2">
            <div className="rounded-lg bg-paper p-6 text-ink">
              <p className="font-bold">6 to 10 guests</p>
              <p className="font-display text-5xl text-plum">NZ$79</p>
            </div>
            <div className="rounded-lg bg-paper p-6 text-ink">
              <p className="font-bold">11 to 16 guests</p>
              <p className="font-display text-5xl text-plum">NZ$99</p>
            </div>
          </div>
          <p className="mt-6 text-paper/80">One payment per party. Print as many copies as you need.</p>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-5 py-20">
        <h2 className="font-display text-4xl text-plum">Questions</h2>
        <div className="mt-8 divide-y divide-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="cursor-pointer list-none text-lg font-bold">
                {f.q}
                <span className="float-right text-gold group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
