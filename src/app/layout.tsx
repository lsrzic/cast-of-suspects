import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import Link from "next/link";
import { ENGINES } from "@/lib/engines";
import { PRICING, SITE, siteUrl } from "@/lib/site";
import "./globals.css";

// Pōhutukawa Summer type: DM Serif Display headings with DM Sans for editorial and body text
const display = DM_Serif_Display({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-display",
  display: "swap",
});

const editorial = DM_Sans({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-editorial",
  display: "swap",
});

const body = DM_Sans({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

const base = siteUrl();

export const metadata: Metadata = {
  title: {
    default: "WHODUNNIT? The Great Kiwi Murder Mystery · Personalised murder mystery party games",
    template: "%s · WHODUNNIT?",
  },
  description:
    `Personalised murder mystery dinner party kits written around your real guests: their names, photos, jobs and in-jokes. Made in Aotearoa New Zealand, fully customisable and ready to print in minutes. ${PRICING.onSale ? "Christmas sale: " : ""}${PRICING.singleLabel} a story, or all ${PRICING.storyCount} for ${PRICING.bundleLabel}.`,
  keywords: [
    "murder mystery party game New Zealand",
    "personalised murder mystery kit NZ",
    "Kiwi murder mystery dinner party",
    "printable murder mystery game for 6 to 20 players",
    "Christmas murder mystery NZ",
    "bach weekend party game",
  ],
  metadataBase: new URL(base),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_NZ",
    siteName: SITE.brand,
    url: base,
    title: "WHODUNNIT? The Great Kiwi Murder Mystery",
    description: `Murder mystery party kits written around your real guests: their names, faces, jobs and family in-jokes. Made in Aotearoa New Zealand, from ${PRICING.singleLabel}.`,
  },
  twitter: {
    card: "summary_large_image",
    title: "WHODUNNIT? The Great Kiwi Murder Mystery",
    description: `Personalised printable murder mystery kits starring your family and mates. Made in Aotearoa New Zealand, from ${PRICING.singleLabel}.`,
  },
};

function BrandCrest() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 30 30"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="15" cy="15" r="13.5" fill="#183d31" stroke="#b58222" strokeWidth="1.5" />
      <circle cx="15" cy="15" r="10.5" stroke="#e5be67" strokeWidth="0.7" strokeOpacity="0.45" />
      {/* Subtle silver-fern frond curving along the left edge */}
      <path
        d="M9.5 21.5C8.5 16.5 10.5 11.2 15.2 8.2"
        stroke="#e5be67"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M9.4 18.2L7.3 17.1M9.8 15.2L7.6 13.8M11.1 12.4L9.2 10.9M13.1 10.2L11.7 8.5"
        stroke="#e5be67"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      {/* Mystery keyhole */}
      <circle cx="17.2" cy="13" r="2.35" fill="#faf6ee" />
      <path d="M15.8 14.9L15.1 20.2H19.3L18.6 14.9H15.8Z" fill="#faf6ee" />
    </svg>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-NZ"
      className={`${display.variable} ${editorial.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans selection:bg-gold-light/40 selection:text-pounamu-deeper">
        {PRICING.onSale && (
          <Link
            href="/#pricing"
            className="block bg-crimson px-4 py-2 text-center text-sm font-bold text-paper transition hover:bg-crimson/90"
          >
            🎄 {PRICING.saleName}: every story {PRICING.singleLabel}
            <span className="hidden sm:inline"> (normally {PRICING.regularSingleLabel})</span> · All {PRICING.storyCount} for {PRICING.bundleLabel}{" "}
            <span className="hidden underline underline-offset-4 sm:inline">See the deals →</span>
          </Link>
        )}
        <header className="sticky top-0 z-40 border-b border-line/90 bg-paper/92 backdrop-blur-md">
          <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5">
            <Link href="/" className="group flex shrink-0 items-center gap-2 sm:gap-2.5">
              <BrandCrest />
              <span className="flex flex-col leading-none">
                <span className="whitespace-nowrap font-display text-xl tracking-[0.02em] text-pounamu transition group-hover:text-pounamu-dark sm:text-2xl">
                  {SITE.brand}
                </span>
                <span className="mt-1 hidden whitespace-nowrap text-[0.7rem] font-bold tracking-[0.14em] text-ink/60 uppercase sm:block">
                  {SITE.tagline}
                </span>
              </span>
            </Link>
            <div className="flex items-center gap-5 text-sm font-bold text-ink/85 sm:gap-7">
              <Link href="/#stories" className="hidden transition hover:text-pounamu sm:inline">
                Stories
              </Link>
              <Link href="/#how" className="hidden transition hover:text-pounamu sm:inline">
                How it works
              </Link>
              <Link href="/#whats-inside" className="hidden transition hover:text-pounamu md:inline">
                Inside the kit
              </Link>
              <Link href="/#pricing" className="hidden transition hover:text-pounamu lg:inline">
                Pricing
              </Link>
              <Link href="/#faq" className="hidden transition hover:text-pounamu sm:inline">
                FAQ
              </Link>
              <Link href="/#stories" className="btn whitespace-nowrap px-3.5 py-2 text-xs sm:px-4 sm:text-sm">
                Create your game
              </Link>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-24 border-t border-gold/30 bg-pounamu-deeper text-paper/80">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2.5">
                <BrandCrest />
                <div>
                  <p className="font-display text-2xl tracking-[0.02em] text-paper">{SITE.brand}</p>
                  <p className="mt-1 text-xs font-bold tracking-[0.14em] text-gold-light uppercase">{SITE.tagline}</p>
                </div>
              </div>
              <p className="mt-3 leading-relaxed text-paper/72">
                Personalised murder mystery dinner party kits, written around your real guests. Made in Aotearoa New Zealand.
              </p>
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-gold-light uppercase">Kiwi Stories</p>
              <ul className="mt-3 space-y-2">
                {ENGINES.map((engine) => (
                  <li key={engine.id}>
                    <Link href={`/stories/${engine.id}`} className="transition hover:text-gold-light">
                      {engine.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-gold-light uppercase">Information</p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a href="/sample/sample-kit.pdf" target="_blank" className="transition hover:text-gold-light">
                    Free sample kit (PDF)
                  </a>
                </li>
                <li>
                  <Link href="/terms" className="transition hover:text-gold-light">
                    Terms of sale
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="transition hover:text-gold-light">
                    Privacy policy
                  </Link>
                </li>
                <li>
                  <Link href="/refunds" className="transition hover:text-gold-light">
                    Refunds
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-gold-light uppercase">Get in touch</p>
              <p className="mt-3 text-paper/75">
                Questions? Email{" "}
                <a
                  href={`mailto:${SITE.email}`}
                  className="text-gold-light underline decoration-gold-light/40 underline-offset-4 transition hover:text-paper"
                >
                  {SITE.email}
                </a>
              </p>
              <p className="mt-3 text-xs text-paper/55">
                All prices in New Zealand dollars (NZD) · {PRICING.singleLabel} a story · All {PRICING.storyCount} for {PRICING.bundleLabel}.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
