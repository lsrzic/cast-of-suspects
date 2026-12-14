import Link from "next/link";
import { OPTIONS } from "./content";

/** Small floating switcher shown on each design option preview. */
export default function OptionBar({ current }: { current: string }) {
  return (
    <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-3" style={{ fontFamily: "system-ui, sans-serif" }}>
      <div className="flex items-center gap-1 rounded-full border border-black/15 bg-white/95 p-1.5 text-[13px] text-[#111] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.45)] backdrop-blur">
        <Link href="/design-options" className="rounded-full px-3 py-1.5 font-semibold hover:bg-black/5">
          All options
        </Link>
        {OPTIONS.map((o) => (
          <Link
            key={o.slug}
            href={`/design-options/${o.slug}`}
            className={`rounded-full px-3 py-1.5 font-semibold ${o.slug === current ? "bg-[#111] text-white" : "hover:bg-black/5"}`}
            title={o.name}
          >
            {o.slug}
            <span className="hidden sm:inline"> · {o.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
