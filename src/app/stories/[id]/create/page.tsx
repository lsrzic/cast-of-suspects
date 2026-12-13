import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ENGINES, getEngine, defaultCustomisation } from "@/lib/engines";
import OrderForm from "@/components/OrderForm";

export function generateStaticParams() {
  return ENGINES.map((e) => ({ id: e.id }));
}

export async function generateMetadata(props: PageProps<"/stories/[id]/create">): Promise<Metadata> {
  const { id } = await props.params;
  const e = getEngine(id);
  return e ? { title: `Personalise ${e.title}` } : {};
}

export default async function CreatePage(props: PageProps<"/stories/[id]/create">) {
  const { id } = await props.params;
  const e = getEngine(id);
  if (!e) notFound();
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <p className="text-xs font-bold tracking-widest text-gold uppercase">Personalise</p>
      <h1 className="mt-1 font-display text-4xl text-plum">{e.title}</h1>
      <OrderForm
        storyId={e.id}
        min={e.players.min}
        max={e.players.max}
        customisable={e.customisable}
        defaults={defaultCustomisation(e)}
      />
    </div>
  );
}
