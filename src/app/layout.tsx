import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { ENGINES } from "@/lib/engines";
import "./globals.css";

const display = localFont({
  src: "../fonts/AbrilFatface-Regular.ttf",
  variable: "--font-display",
  display: "swap",
});

const editorial = localFont({
  src: [
    { path: "../fonts/PT_Serif-Web-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/PT_Serif-Web-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-editorial",
  display: "swap",
});

const body = localFont({
  src: [
    { path: "../fonts/PT_Sans-Web-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/PT_Sans-Web-Italic.ttf", weight: "400", style: "italic" },
    { path: "../fonts/PT_Sans-Web-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Cast of Suspects: personalised murder mystery party games", template: "%s · Cast of Suspects" },
  description:
    "Murder mystery party kits written around your real guests: their names, photos, jobs and in-jokes. Made in New Zealand, ready to print in minutes.",
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
};

function BrandCrest() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-gold"
    >
      <circle cx="14" cy="14" r="12.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="14" cy="14" r="9.5" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.5" />
      <circle cx="14" cy="11.5" r="2.75" fill="#4a1d3f" />
      <path d="M12.2 13.8L11.3 19.2H16.7L15.8 13.8H12.2Z" fill="#4a1d3f" />
    </svg>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-NZ"
      className={`${display.variable} ${editorial.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans selection:bg-gold-light/40 selection:text-plum-deeper">
        <header className="sticky top-0 z-40 border-b border-line/90 bg-paper/92 backdrop-blur-md">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5">
            <Link href="/" className="group flex shrink-0 items-center gap-2 sm:gap-2.5">
              <BrandCrest />
              <span className="whitespace-nowrap font-display text-xl tracking-[-0.01em] text-plum transition group-hover:text-plum-dark sm:text-2xl">
                Cast of Suspects
              </span>
            </Link>
            <div className="flex items-center gap-5 text-sm font-bold text-ink/85 sm:gap-7">
              <Link href="/#stories" className="hidden transition hover:text-plum sm:inline">
                Stories
              </Link>
              <Link href="/#how" className="hidden transition hover:text-plum sm:inline">
                How it works
              </Link>
              <Link href="/#whats-inside" className="hidden transition hover:text-plum md:inline">
                Inside the kit
              </Link>
              <Link href="/#faq" className="hidden transition hover:text-plum sm:inline">
                FAQ
              </Link>
              <Link href="/#stories" className="btn whitespace-nowrap px-3.5 py-2 text-xs sm:px-4 sm:text-sm">
                Create your game
              </Link>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-24 border-t border-gold/30 bg-plum-deeper text-paper/80">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <p className="font-display text-2xl text-paper">Cast of Suspects</p>
              <p className="mt-3 leading-relaxed text-paper/70">
                Personalised murder mystery dinner party kits, written around your real guests. Made in Aotearoa New Zealand.
              </p>
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-gold-light uppercase">Stories</p>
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
                  href={`mailto:${process.env.SUPPORT_EMAIL ?? "hello@example.com"}`}
                  className="text-gold-light underline decoration-gold-light/40 underline-offset-4 transition hover:text-paper"
                >
                  {process.env.SUPPORT_EMAIL ?? "hello@example.com"}
                </a>
              </p>
              <p className="mt-3 text-xs text-paper/55">All prices in New Zealand dollars (NZD).</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
