import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <article className="prose-legal mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display text-5xl text-plum">Privacy policy</h1>
      <p className="text-muted">Last updated {SITE.updated}</p>
      <p>
        {SITE.brand} ({SITE.legalName}) follows the Privacy Act 2020. This policy explains what we collect, why, and how long we keep
        it. Questions or requests: {SITE.email}.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Your email address and party details (date, time, address, host name).</li>
        <li>Your guests&apos; names, pronouns, age range, job, hobby, habit, in-jokes, photos and any family details you add.</li>
        <li>Payment details, which are handled by Stripe. We never see or store your card number.</li>
      </ul>

      <h2>Why we use it</h2>
      <p>Only to write, deliver and support your kit, and to send you a reminder before your party and a request for feedback after it.</p>

      <h2>Who we share it with</h2>
      <p>We use trusted services to run the business. Some are based overseas, and they process your information on our behalf:</p>
      <ul>
        <li>Anthropic (USA): writes and checks the text of your kit. Guest photos are not sent to it.</li>
        <li>Stripe (USA and elsewhere): takes payment.</li>
        <li>Supabase (stores orders and photos), Vercel (hosts the website) and Resend (sends email).</li>
      </ul>
      <p>We don&apos;t sell your information or use your guests&apos; details for marketing.</p>

      <h2>How long we keep it</h2>
      <p>
        Guest photos, guest details and your kit files are deleted automatically 30 days after your party date. We keep a basic record
        of the order (your email, the amount and the date) for our tax records, as the law requires.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to see, correct or delete your information at any time by emailing {SITE.email}. If you&apos;re unhappy with how we
        handle it, you can complain to the Office of the Privacy Commissioner (privacy.org.nz).
      </p>

      <h2>Cookies</h2>
      <p>We only use what the website needs to work, plus your browser saving your order form so you don&apos;t lose it. No advertising trackers.</p>
    </article>
  );
}
