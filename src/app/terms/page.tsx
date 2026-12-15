import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of sale" };

export default function Terms() {
  return (
    <article className="prose-legal mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display text-5xl text-plum">Terms of sale</h1>
      <p className="text-muted">Last updated {SITE.updated}</p>

      <h2>Who we are</h2>
      <p>
        {SITE.brandInText} is run by {SITE.legalName}
        {SITE.nzbn ? ` (NZBN ${SITE.nzbn})` : ""}, based in {SITE.location}. You can contact us at {SITE.email}.
      </p>

      <h2>What you are buying</h2>
      <p>
        A personalised murder mystery party kit, delivered as downloadable PDF files by email. It is not a physical product and
        nothing is posted to you. Each kit is written for the guests and details you give us, using software including artificial
        intelligence, then checked automatically before it is sent.
      </p>
      <p>Prices are in New Zealand dollars and include any GST that applies. Payment is taken by card through Stripe when you order.</p>

      <h2>Delivery</h2>
      <p>
        Most kits arrive within a few minutes. If our checks flag something for a person to review, it can take up to one working day.
        If we can&apos;t deliver your kit, we&apos;ll refund you in full.
      </p>

      <h2>Your information and your guests&apos;</h2>
      <p>
        By ordering, you confirm that your guests are happy for you to share their names, photos and the details you enter, and that
        the details are not hurtful or offensive. Please don&apos;t include anything private or sensitive. See our{" "}
        <a href="/privacy" className="underline">
          privacy policy
        </a>{" "}
        for how we handle it.
      </p>

      <h2>Using your kit</h2>
      <p>
        You can print and copy your kit as often as you like for your own party, and share each guest&apos;s files with them. You may not
        resell the kit or the stories. The stories, characters and designs remain our copyright.
      </p>

      <h2>Your rights</h2>
      <p>
        Nothing in these terms limits your rights under the Consumer Guarantees Act 1993 or the Fair Trading Act 1986. If a kit has a
        fault, such as a missing guest or a mistake in the story, tell us and we&apos;ll fix it or refund you. See our{" "}
        <a href="/refunds" className="underline">
          refund policy
        </a>
        .
      </p>

      <h2>Content</h2>
      <p>
        The stories involve a fictional murder and are intended for ages 16 and over. They contain no gore. Hosts are responsible for
        choosing a story that suits their guests.
      </p>

      <h2>Liability</h2>
      <p>
        To the extent the law allows, our total liability for any order is limited to the price you paid for it. We aren&apos;t
        responsible for how the game is played on the night.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms. The version on this page when you order is the one that applies to your order.</p>
    </article>
  );
}
