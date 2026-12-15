import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Home from "@/app/page";
import { FONT_PAIRS } from "@/components/kiwi-looks/looks";

export function generateStaticParams() {
  return FONT_PAIRS.map((l) => ({ pair: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/kiwi-fonts/[pair]">): Promise<Metadata> {
  const { pair } = await params;
  const l = FONT_PAIRS.find((x) => x.slug === pair);
  return { title: l ? `Pōhutukawa fonts: ${l.name}` : "Pōhutukawa fonts", robots: { index: false, follow: false } };
}

/** The real homepage in Pōhutukawa Summer colours, trying a different font pairing. */
export default async function KiwiFontPage({ params }: PageProps<"/kiwi-fonts/[pair]">) {
  const { pair } = await params;
  const l = FONT_PAIRS.find((x) => x.slug === pair);
  if (!l) notFound();
  const vars = Object.entries(l.vars)
    .map(([k, v]) => `${k}:${v};`)
    .join("");
  const css = `html:root{${vars}}.velvet-surface{background-image:${l.velvet} !important;}${l.extra ?? ""}`;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <Home />
      <div className="fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-1.5 px-3" style={{ fontFamily: "system-ui, sans-serif" }}>
        <p className="rounded-full bg-black/75 px-3 py-1 text-[12px] text-white">
          {l.name}: {l.fontNames}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-black/15 bg-white/95 p-1.5 text-[13px] text-[#111] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.45)] backdrop-blur">
          {FONT_PAIRS.map((o, i) => (
            <Link key={o.slug} href={`/kiwi-fonts/${o.slug}`} className={`rounded-full px-3 py-1.5 font-semibold ${o.slug === l.slug ? "bg-[#1d4a35] text-white" : "hover:bg-black/5"}`}>
              {i + 1}
              <span className="hidden sm:inline"> · {o.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
