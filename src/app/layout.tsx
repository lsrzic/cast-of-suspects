import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import "./globals.css";

const display = localFont({ src: "../fonts/AbrilFatface-Regular.ttf", variable: "--font-display", display: "swap" });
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NZ" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-line bg-paper/90 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
            <Link href="/" className="font-display text-2xl text-plum">
              Cast of Suspects
            </Link>
            <div className="flex items-center gap-6 text-sm font-bold">
              <Link href="/#stories" className="hover:text-plum">
                Stories
              </Link>
              <Link href="/#how" className="hidden hover:text-plum sm:inline">
                How it works
              </Link>
              <Link href="/#faq" className="hidden hover:text-plum sm:inline">
                FAQ
              </Link>
              <Link href="/#stories" className="btn px-4 py-2">
                Create your game
              </Link>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-20 bg-plum-dark text-paper/80">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 text-sm sm:grid-cols-3">
            <div>
              <p className="font-display text-xl text-paper">Cast of Suspects</p>
              <p className="mt-2">Personalised murder mystery games, made in Aotearoa New Zealand.</p>
            </div>
            <div className="flex flex-col gap-2">
              <Link href="/terms">Terms of sale</Link>
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/refunds">Refunds</Link>
            </div>
            <div>
              <p>Questions? Email {process.env.SUPPORT_EMAIL ?? "hello@example.com"}</p>
              <p className="mt-2">Prices in NZ dollars.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
