"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function CancelledNotice({ storyId }: { storyId: string }) {
  const sp = useSearchParams();
  if (sp.get("cancelled") !== "1") return null;

  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold-light/40 bg-pounamu-deeper/80 px-4 py-3 text-sm text-paper"
    >
      <span>Payment wasn&apos;t completed — no worries, your guest details are still saved if you&apos;d like to carry on.</span>
      <Link href={`/stories/${storyId}/create`} className="font-bold text-gold-light underline underline-offset-4 hover:text-paper">
        Return to your draft →
      </Link>
    </div>
  );
}
