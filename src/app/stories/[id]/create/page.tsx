import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ENGINES, getEngine, defaultCustomisation } from "@/lib/engines";
import { getStoryArt } from "@/lib/story-art";
import OrderForm from "@/components/OrderForm";

export function generateStaticParams() {
  return ENGINES.map((e) => ({ id: e.id }));
}

export async function generateMetadata(props: PageProps<"/stories/[id]/create">): Promise<Metadata> {
  const { id } = await props.params;
  const e = getEngine(id);
  return e ? { title: `Personalise ${e.title}`, robots: { index: false, follow: true } } : {};
}

export default async function CreatePage(props: PageProps<"/stories/[id]/create">) {
  const { id } = await props.params;
  const e = getEngine(id);
  if (!e) notFound();
  const art = getStoryArt(e.id);

  return (
    <>
      <section className="velvet-surface text-paper">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 px-5 py-9 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-gold-light/30 shadow-md">
              <Image
                src={art.image}
                alt={art.alt}
                fill
                sizes="112px"
                loading="eager"
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-gold-light uppercase">
                Personalise your kit · {e.players.min}–{e.players.max} guests
              </p>
              <h1 className="mt-1 font-display text-3xl text-paper sm:text-4xl">{e.title}</h1>
            </div>
          </div>
          <Link
            href={`/stories/${e.id}`}
            className="self-start text-sm font-bold text-gold-light transition hover:text-paper sm:self-center"
          >
            ← Back to story
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-5 py-10">
        <OrderForm
          storyId={e.id}
          storyTitle={e.title}
          min={e.players.min}
          max={e.players.max}
          customisable={e.customisable}
          defaults={defaultCustomisation(e)}
          otherStoryTitles={ENGINES.filter((x) => x.id !== e.id).map((x) => x.title)}
        />
      </div>
    </>
  );
}
