import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Refunds" };

export default function Refunds() {
  return (
    <article className="prose-legal mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display text-5xl text-plum">Refunds</h1>
      <p className="text-muted">Last updated {SITE.updated}</p>
      <p>Every kit is written just for your group, so we can&apos;t resell it. But we want every party to work, so here&apos;s our promise.</p>
      <h2>We&apos;ll fix it or refund you if</h2>
      <ul>
        <li>Your kit doesn&apos;t arrive within one working day.</li>
        <li>A guest is missing, a name or pronoun is wrong, or the story has a mistake that stops it being solved.</li>
        <li>Something in the kit is hurtful or not what you&apos;d reasonably expect.</li>
      </ul>
      <p>
        Email {SITE.email} with your order email address and what&apos;s wrong. We&apos;ll usually rebuild your kit the same day, or refund you
        in full if you prefer.
      </p>
      <h2>Change of mind</h2>
      <p>
        Because kits are personalised and delivered straight away, we don&apos;t offer refunds for change of mind once your kit has been
        delivered. If you entered a detail wrong, tell us before the party and we&apos;ll do our best to fix it.
      </p>
      <p>This doesn&apos;t affect your rights under the Consumer Guarantees Act 1993.</p>
    </article>
  );
}
