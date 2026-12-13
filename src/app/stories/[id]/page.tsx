import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ENGINES, getEngine, resolveEngine, defaultCustomisation } from "@/lib/engines";

export function generateStaticParams() {
  return ENGINES.map((e) => ({ id: e.id }));
}

export async function generateMetadata(props: PageProps<"/stories/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const e = getEngine(id);
  return e ? { title: e.title, description: `${e.tagline} ${e.blurb}`.slice(0, 300) } : {};
}

const INCLUDED = [
  "Host guide with read-aloud scenes, a running order and the sealed solution",
  "A personalised character booklet for every guest, with their photo",
  "Invitations for every guest, ready to send",
  "Evidence cards for each round, plus two group votes on what happens next",
  "A newspaper front page starring your guests",
  "Name tags and accusation slips",
];

export default async function StoryPage(props: PageProps<"/stories/[id]">) {
  const { id } = await props.params;
  const base = getEngine(id);
  if (!base) notFound();
  const e = resolveEngine(base, defaultCustomisation(base));

  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <Link href="/#stories" className="text-sm font-bold text-plum">
        ← All stories
      </Link>
      <p className="mt-6 text-xs font-bold tracking-widest text-gold uppercase">
        {e.players.min}–{e.players.max} guests · {e.duration_minutes[0] / 60}–{e.duration_minutes[1] / 60} hours · {e.age_rating}
      </p>
      <h1 className="mt-2 font-display text-5xl text-plum">{e.title}</h1>
      <p className="mt-4 text-xl">{e.tagline}</p>
      <p className="mt-4 max-w-3xl text-muted">{e.blurb}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/stories/${e.id}/create`} className="btn">
          Personalise this story
        </Link>
        <a href="/sample/sample-kit.pdf" target="_blank" className="inline-flex items-center rounded-md border border-plum px-5 py-3 font-bold text-plum transition hover:bg-plum hover:text-paper">
          See a free sample
        </a>
        <span className="self-center text-sm text-muted">NZ$79 for up to 10 guests · NZ$99 for 11 to 16</span>
      </div>

      <div className="mt-14 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="font-display text-3xl text-plum">The suspects</h2>
          <p className="mt-2 text-muted">Six main suspects, each played by one of your guests and built from their real quirks.</p>
          <ul className="mt-6 space-y-4">
            {e.core_roles.map((r) => (
              <li key={r.id} className="rounded-lg border border-line bg-white p-4">
                <p className="font-bold text-plum">{r.title.replace(" (the killer)", "")}</p>
                <p className="text-muted">{r.summary}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            More than six guests? Extras play one of {e.optional_roles.length} smaller roles, like {e.optional_roles
              .slice(0, 3)
              .map((o) => o.title)
              .join(", ")}
            , each with a secret and a clue of their own.
          </p>
        </section>
        <section>
          <h2 className="font-display text-3xl text-plum">What&apos;s in the kit</h2>
          <ul className="mt-6 space-y-3">
            {INCLUDED.map((i) => (
              <li key={i} className="flex gap-3">
                <span className="text-gold">✦</span>
                <span>{i}</span>
              </li>
            ))}
          </ul>
          <h2 className="mt-10 font-display text-3xl text-plum">Make it yours</h2>
          <ul className="mt-6 space-y-3">
            {[...e.customisable.map((c) => c.label), "Your family pet and what's for dinner", "The tone: cosy, classic or spooky", "Who the killer is, or leave it to chance"].map((i) => (
              <li key={i} className="flex gap-3">
                <span className="text-gold">✦</span>
                <span>{i}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
