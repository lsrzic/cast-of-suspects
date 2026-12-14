import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Home from "@/app/page";
import { LOOKS } from "@/components/kiwi-looks/looks";

export function generateStaticParams() {
  return LOOKS.map((l) => ({ look: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/kiwi-looks/[look]">): Promise<Metadata> {
  const { look } = await params;
  const l = LOOKS.find((x) => x.slug === look);
  return { title: l ? `Kiwi look: ${l.name}` : "Kiwi look", robots: { index: false, follow: false } };
}

/** The real homepage, unchanged in layout, with a different colour and font palette applied. */
export default async function KiwiLookPage({ params }: PageProps<"/kiwi-looks/[look]">) {
  const { look } = await params;
  const l = LOOKS.find((x) => x.slug === look);
  if (!l) notFound();
  const vars = Object.entries(l.vars)
    .map(([k, v]) => `${k}:${v};`)
    .join("");
  const css = `html:root{${vars}}${l.velvet ? `.velvet-surface{background-image:${l.velvet} !important;}` : ""}${l.extra ?? ""}`;
  return (
    <>
      {l.slug !== "current" && <style dangerouslySetInnerHTML={{ __html: css }} />}
      <Home />
      <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-3" style={{ fontFamily: "system-ui, sans-serif" }}>
        <div className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-black/15 bg-white/95 p-1.5 text-[13px] text-[#111] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.45)] backdrop-blur">
          {LOOKS.map((o) => (
            <Link
              key={o.slug}
              href={`/kiwi-looks/${o.slug}`}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 font-semibold ${o.slug === l.slug ? "bg-[#111] text-white" : "hover:bg-black/5"}`}
            >
              <span className="flex gap-0.5">
                {o.swatches.slice(0, 3).map((c) => (
                  <span key={c} className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10" style={{ background: c }} />
                ))}
              </span>
              <span className="hidden sm:inline">{o.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
