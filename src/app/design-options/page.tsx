import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { OPTIONS } from "@/components/design-options/content";

export const metadata: Metadata = {
  title: "Five website design options",
  robots: { index: false, follow: false },
};

export default function DesignOptionsIndex() {
  return (
    <div className="design-option min-h-screen bg-[#ecebe7] py-14 text-[#111]" style={{ fontFamily: "system-ui, sans-serif" }}>
      <div className="mx-auto max-w-7xl px-5">
        <p className="text-xs font-bold tracking-[0.2em] text-black/50 uppercase">Cast of Suspects · Design options</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">Five website directions</h1>
        <p className="mt-3 max-w-2xl text-black/65">
          Each option is a full homepage using the same content, stories and photos. Click one to open it full size, then use the bar at the bottom to flick between them. The live site is unchanged.
        </p>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {OPTIONS.map((o) => (
            <Link key={o.slug} href={`/design-options/${o.slug}`} className="group block overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/10 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="relative aspect-[4/3] overflow-hidden border-b border-black/10 bg-black/5">
                <Image src={`/design-options/option-${o.slug}.jpg`} alt={`Preview of design option ${o.slug}, ${o.name}`} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover object-top transition duration-500 group-hover:scale-[1.02]" />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">
                    <span className="text-black/40">{o.slug}.</span> {o.name}
                  </h2>
                  <span className="flex gap-1">
                    {o.swatches.map((c) => (
                      <span key={c} className="h-4 w-4 rounded-full ring-1 ring-black/15" style={{ backgroundColor: c }} />
                    ))}
                  </span>
                </div>
                <p className="mt-2 text-sm text-black/65">{o.summary}</p>
                <p className="mt-3 text-xs text-black/45">Fonts: {o.fonts}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
