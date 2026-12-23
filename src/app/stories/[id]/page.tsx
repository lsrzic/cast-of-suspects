import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ENGINES, getEngine, resolveEngine, defaultCustomisation } from "@/lib/engines";
import { getStoryArt } from "@/lib/story-art";
import { PRICING, siteUrl } from "@/lib/site";
import { storyGraphJsonLd } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import CancelledNotice from "@/components/CancelledNotice";

export function generateStaticParams() {
  return ENGINES.map((e) => ({ id: e.id }));
}

export async function generateMetadata(props: PageProps<"/stories/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const e = getEngine(id);
  if (!e) return {};
  const art = getStoryArt(e.id);
  const desc = `${e.tagline} ${e.blurb}`.slice(0, 300);
  const url = `${siteUrl()}/stories/${e.id}`;
  return {
    title: e.title,
    description: desc,
    alternates: { canonical: `/stories/${e.id}` },
    openGraph: {
      type: "website",
      locale: "en_NZ",
      url,
      title: `${e.title} · Personalised NZ Murder Mystery Kit`,
      description: desc,
      images: [{ url: art.image, width: 1200, height: 900, alt: art.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${e.title} · WHODUNNIT?`,
      description: e.tagline,
      images: [art.image],
    },
  };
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
  const art = getStoryArt(e.id);
  const otherStories = ENGINES.filter((other) => other.id !== e.id);

  return (
    <>
      <JsonLd data={storyGraphJsonLd(e, art)} />

      {/* Illustrated Story Hero */}
      <section className="velvet-surface text-paper">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
          <Suspense fallback={null}>
            <CancelledNotice storyId={e.id} />
          </Suspense>

          <Link
            href="/#stories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-gold-light transition hover:text-paper"
          >
            ← All stories
          </Link>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-gold-light uppercase">
                {art.eyebrow} · {e.players.min}–{e.players.max} guests · {e.duration_minutes[0] / 60}–{e.duration_minutes[1] / 60} hours · {e.age_rating}
              </p>
              <h1 className="mt-3 font-display text-4xl leading-[1.08] tracking-[-0.015em] text-paper sm:text-5xl lg:text-6xl">
                {e.title}
              </h1>
              <p className="mt-4 font-serif text-xl leading-relaxed text-gold-light/95">{e.tagline}</p>
              <p className="mt-4 max-w-xl leading-relaxed text-paper/80">{e.blurb}</p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link href={`/stories/${e.id}/create`} className="btn-gold">
                  Personalise this story
                </Link>
                <a href="/sample/sample-kit.pdf" target="_blank" className="btn-ghost-light">
                  See a free sample
                </a>
              </div>
              <p className="mt-4 text-sm text-paper/70">
                {PRICING.onSale && (
                  <span className="mr-2 rounded-full bg-crimson px-2.5 py-0.5 text-xs font-bold tracking-wide text-paper uppercase">
                    {PRICING.saleName}
                  </span>
                )}
                {PRICING.onSale && <s className="mr-1.5">{PRICING.regularSingleLabel}</s>}
                <strong className="text-paper">{PRICING.singleLabel}</strong> for 6 to 20 guests · All {PRICING.storyCount} stories for{" "}
                {PRICING.bundleLabel} · Fully customisable, instant printable PDF kit
              </p>
              <p className="mt-3 max-w-xl text-sm text-paper/80">
                <span className="font-bold text-gold-light">Want it somewhere else?</span>{" "}
                <Link
                  href={`/stories/${e.id}/create?setting=own`}
                  className="font-bold text-paper underline decoration-gold-light/60 underline-offset-4 transition hover:text-gold-light"
                >
                  Move this story to your own setting →
                </Link>
              </p>
            </div>

            <figure className="bookplate-dark">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={art.image}
                  alt={art.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  preload
                  fetchPriority="high"
                  className="object-cover"
                />
              </div>
              <figcaption className="border-t border-gold-light/15 bg-pounamu-deeper/90 px-5 py-3.5 text-sm text-paper/80">
                <span className="font-bold text-gold-light">Suggested dress code:</span>{" "}
                <span className="font-serif italic">{e.default_dress_code}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Suspects */}
          <section>
            <p className="ornament-rule">The cast</p>
            <h2 className="mt-3 font-display text-3xl text-pounamu sm:text-4xl">The suspects</h2>
            <p className="mt-2 text-muted">
              Six main suspects, each played by one of your guests and rewritten around their real job, hobbies and family in-jokes.
            </p>
            <ul className="mt-7 space-y-4">
              {e.core_roles.map((r, idx) => (
                <li
                  key={r.id}
                  className="rounded-xl border border-line bg-white/90 p-5 shadow-[0_6px_18px_-12px_rgba(15,41,33,0.16)]"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-bold text-pounamu">{r.title.replace(" (the killer)", "")}</p>
                    <span className="shrink-0 font-serif text-xs font-bold tracking-[0.15em] text-crimson uppercase">
                      Suspect 0{idx + 1}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{r.summary}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-xl border border-line bg-paper-deep/75 p-5 text-sm text-ink/85">
              <p className="font-bold text-pounamu">Hosting more than six guests?</p>
              <p className="mt-1 leading-relaxed text-muted">
                Extra guests play one of {e.optional_roles.length} smaller roles — like{" "}
                {e.optional_roles
                  .slice(0, 3)
                  .map((o) => o.title)
                  .join(", ")}{" "}
                — each with a secret and a clue of their own.
              </p>
            </div>
          </section>

          {/* Kit preview & Customisation */}
          <aside className="space-y-10">
            <section>
              <p className="ornament-rule">Printable PDF kit</p>
              <h2 className="mt-3 font-display text-3xl text-pounamu sm:text-4xl">What&apos;s in the kit</h2>

              <div className="bookplate mt-6">
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <Image
                    src="/images/kit-flatlay.jpg"
                    alt="Printed murder mystery booklets, wax-sealed clue envelopes, and brass magnifying glass arranged on a candlelit table"
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <ul className="mt-6 space-y-3">
                {INCLUDED.map((i) => (
                  <li key={i} className="flex gap-3 text-ink/90">
                    <span className="mt-0.5 text-gold" aria-hidden="true">
                      ✦
                    </span>
                    <span className="leading-relaxed">{i}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="velvet-surface rounded-xl border border-gold/30 text-paper shadow-md">
              <div className="p-6 sm:p-7">
                <p className="text-xs font-bold tracking-[0.2em] text-gold-light uppercase">Your own setting · No extra cost</p>
                <h2 className="mt-2 font-display text-2xl text-paper sm:text-3xl">Set it anywhere you like</h2>
                <p className="mt-3 leading-relaxed text-paper/85">
                  Love this mystery but not the location? Describe your own place and occasion, like{" "}
                  <span className="font-serif italic">&ldquo;Mum&apos;s 60th at the Raglan surf club&rdquo;</span>. We rewrite the places, props,
                  character titles and clues to fit, and keep the tested plot and solution.
                </p>
                <Link href={`/stories/${e.id}/create?setting=own`} className="btn-gold mt-6 w-full">
                  Use my own setting →
                </Link>
              </div>
            </section>

            <section className="rounded-xl border border-line bg-white/90 p-6 shadow-sm sm:p-7">
              <h2 className="font-display text-2xl text-pounamu sm:text-3xl">Make it yours</h2>
              <p className="mt-1.5 text-sm text-muted">
                Customise the setting while keeping the tested clue trail intact:
              </p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {[
                  ...e.customisable.map((c) => c.label),
                  "Your family pet and what's for dinner",
                  "The tone: cosy, classic or spooky",
                  "Who the killer is, or leave it to chance",
                ].map((i) => (
                  <li key={i} className="flex gap-3">
                    <span className="text-gold" aria-hidden="true">
                      ✦
                    </span>
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
              <Link href={`/stories/${e.id}/create`} className="btn mt-7 w-full">
                Start personalising {e.title} →
              </Link>
            </section>
          </aside>
        </div>

        {/* Explore Other Stories */}
        <section className="mt-20 border-t border-line pt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="ornament-rule">More Kiwi mysteries</p>
              <h2 className="mt-2 font-display text-3xl text-pounamu">Explore another setting</h2>
            </div>
            <Link href="/#stories" className="text-sm font-bold text-pounamu hover:underline">
              View all →
            </Link>
          </div>
          <div className="mt-7 grid gap-6 sm:grid-cols-3">
            {otherStories.map((other) => {
              const otherArt = getStoryArt(other.id);
              return (
                <Link
                  key={other.id}
                  href={`/stories/${other.id}`}
                  className="bookplate group flex flex-col transition duration-300 hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-pounamu-dark">
                    <Image
                      src={otherArt.image}
                      alt={otherArt.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-bold tracking-[0.16em] text-gold uppercase">{otherArt.eyebrow}</p>
                    <h3 className="mt-1 font-display text-xl text-pounamu">{other.title}</h3>
                    <p className="mt-1.5 flex-1 text-sm text-muted">{other.tagline}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
