"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export interface StoryCardData {
  id: string;
  title: string;
  tagline: string;
  eyebrow: string;
  dressHint: string;
  image: string;
  alt: string;
  min: number;
  max: number;
  age: string;
}

type ConceptId = "poster" | "sunday" | "indie";

const CONCEPTS: {
  id: ConceptId;
  num: string;
  name: string;
  fonts: string;
  vibe: string;
  swatches: string[];
}[] = [
  {
    id: "poster",
    num: "01",
    name: "Vintage NZ Travel Poster",
    fonts: "Fraunces + Plus Jakarta Sans",
    vibe: "1960s NZ Railways posters, Tasman teal, pōhutukawa coral & postcard cream",
    swatches: ["#113942", "#c93b2b", "#e5ab3a", "#fbf5e7"],
  },
  {
    id: "sunday",
    num: "02",
    name: "Aotearoa Sunday",
    fonts: "Newsreader + DM Sans",
    vibe: "Bright light-mode hero, NZ House & Garden editorial warmth, kauri green & tōtara clay",
    swatches: ["#f9f6f0", "#1b352c", "#b54d30", "#dfe7de"],
  },
  {
    id: "indie",
    num: "03",
    name: "Bach Weekend Indie",
    fonts: "Bricolage Grotesque + DM Sans + Caveat",
    vibe: "Playful modern Kiwi indie energy, bold rounded type & handwritten party notes",
    swatches: ["#1d4d3a", "#f2bc3d", "#c7352b", "#fdf9f0"],
  },
];

function FernMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d="M5 20C5.5 13 9.5 6.8 18.5 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path
        d="M6.4 16.5L3.5 14.8M8 13.4L5 11.4M10.2 10.6L7.4 8.4M13 8.1L10.7 5.8M15.8 6L14.2 3.8M8.6 15.8L11.6 16.6M10.5 12.6L13.6 13.1M13 9.8L16 10"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Wordmark plus tagline, matching the live site name. */
function ConceptBrand({
  fontFamily,
  color,
  taglineColor,
  weight = "font-bold",
  tracking = "tracking-[-0.02em]",
}: {
  fontFamily: string;
  color: string;
  taglineColor: string;
  weight?: string;
  tracking?: string;
}) {
  return (
    <span className="flex flex-col leading-none">
      <span style={{ fontFamily, color }} className={`whitespace-nowrap text-lg sm:text-2xl ${weight} ${tracking}`}>
        WHODUNNIT?
      </span>
      <span
        style={{ color: taglineColor }}
        className="mt-1 whitespace-nowrap text-[0.52rem] font-bold tracking-[0.08em] uppercase sm:text-[0.68rem] sm:tracking-[0.12em]"
      >
        The Great Kiwi Murder Mystery
      </span>
    </span>
  );
}

export default function DesignShowcase({
  stories,
  initialConcept = "poster",
}: {
  stories: StoryCardData[];
  initialConcept?: ConceptId;
}) {
  const [active, setActive] = useState<ConceptId>(initialConcept);
  const meta = CONCEPTS.find((c) => c.id === active)!;

  return (
    <div className="bg-[#f4f1ea] pb-20">
      {/* Floating Concept Switcher Bar */}
      <div className="sticky top-[61px] z-30 border-b border-black/10 bg-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3.5 sm:px-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#56615b] uppercase">
                Kiwi Design Concepts · Click to compare
              </p>
              <p className="mt-0.5 text-sm text-[#17201c]">
                <strong>{meta.name}</strong> — <span className="text-[#56615b]">{meta.fonts}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {CONCEPTS.map((c) => {
                const selected = c.id === active;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActive(c.id)}
                    className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2 text-left text-xs font-bold transition sm:text-sm ${
                      selected
                        ? "border-[#17201c] bg-[#17201c] text-white shadow-sm"
                        : "border-black/15 bg-[#faf8f4] text-[#17201c] hover:border-black/40 hover:bg-white"
                    }`}
                  >
                    <span className="opacity-65">{c.num}</span>
                    <span>{c.name}</span>
                    <span className="hidden items-center gap-1 sm:inline-flex">
                      {c.swatches.slice(0, 3).map((hex) => (
                        <span
                          key={hex}
                          className="h-2.5 w-2.5 rounded-full border border-white/40"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-2 text-xs text-[#56615b]">{meta.vibe}</p>
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="mx-auto mt-6 max-w-6xl px-3 sm:px-5">
        <div className="overflow-hidden rounded-2xl border border-black/15 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.3)]">
          <div className={active === "poster" ? "block" : "hidden"}>
            <ConceptPoster stories={stories} />
          </div>
          <div className={active === "sunday" ? "block" : "hidden"}>
            <ConceptSunday stories={stories} />
          </div>
          <div className={active === "indie" ? "block" : "hidden"}>
            <ConceptIndie stories={stories} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   CONCEPT 01 — VINTAGE NZ TRAVEL POSTER
   Fonts: Fraunces (soft vintage optical serif) + Plus Jakarta Sans
   Palette: Tasman Coastal Teal (#113942), Pōhutukawa Coral (#c93b2b),
            Kōwhai Gold (#e5ab3a), Postcard Cream (#fbf5e7)
   ============================================================================ */
function ConceptPoster({ stories }: { stories: StoryCardData[] }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-jakarta), sans-serif",
        backgroundColor: "#fbf5e7",
        color: "#14262b",
      }}
    >
      {/* Concept Nav */}
      <div className="flex items-center justify-between border-b-2 border-[#113942]/15 bg-[#fbf5e7] px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#c93b2b] bg-[#113942] text-[#e5ab3a]">
            <FernMark className="h-5 w-5" />
          </span>
          <ConceptBrand
            fontFamily="var(--font-fraunces), Georgia, serif"
            color="#113942"
            taglineColor="#6d4a16"
          />
        </div>
        <div className="hidden items-center gap-6 text-sm font-semibold text-[#113942]/80 sm:flex">
          <span>Stories</span>
          <span>How it works</span>
          <span>Pricing</span>
          <span className="rounded-full bg-[#c93b2b] px-4 py-2 text-xs font-bold tracking-wide text-[#fffdf8]">
            Create your game
          </span>
        </div>
      </div>

      {/* Hero — Postcard Framed Tasman Coastal Teal */}
      <section className="relative bg-[#113942] p-5 text-[#fbf5e7] sm:p-10">
        <div className="relative rounded-xl border-2 border-[#e5ab3a]/40 bg-[#0d2d34] px-6 py-12 sm:px-10 sm:py-16">
          {/* Retro NZ Postmark Stamp */}
          <div className="pointer-events-none absolute top-4 right-5 hidden h-20 w-20 rotate-12 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#e5ab3a]/55 bg-[#0d2d34] text-center text-[8px] font-bold tracking-[0.14em] text-[#e5ab3a]/85 uppercase lg:flex">
            <span>Aotearoa</span>
            <span className="my-0.5 text-[11px] text-[#fbf5e7]">★ NZ ★</span>
            <span>Print Tonight</span>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[#e5ab3a]/40 bg-[#113942] px-3.5 py-1 text-xs font-bold tracking-[0.14em] text-[#e5ab3a] uppercase">
                <FernMark className="h-3.5 w-3.5" />
                <span>Made in Aotearoa New Zealand</span>
              </p>
              <h1
                style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                className="mt-5 text-4xl leading-[1.05] font-semibold tracking-[-0.025em] text-[#fbf5e7] sm:text-6xl"
              >
                A Kiwi whodunnit{" "}
                <span className="italic text-[#e5ab3a]">starring your lot.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#fbf5e7]/85 sm:text-lg">
                Murder mystery dinner party kits written around your real guests — their faces, jobs, habits and the family in-jokes only you get. Print at home in minutes.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <span className="rounded-full bg-[#c93b2b] px-6 py-3.5 text-sm font-bold text-[#fffdf8] shadow-lg">
                  Choose your story →
                </span>
                <span className="rounded-full border border-[#fbf5e7]/40 px-6 py-3.5 text-sm font-bold text-[#fbf5e7]">
                  Free sample PDF
                </span>
              </div>
              <p className="mt-5 text-sm font-medium text-[#e5ab3a]">
                6–10 guests NZ$19.99 · 11–20 guests NZ$24.99 · Edit names &amp; bios anytime
              </p>
            </div>

            {/* Postcard Collage */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="overflow-hidden rounded-xl border-4 border-[#fbf5e7] bg-[#fbf5e7] shadow-2xl">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image unoptimized
                    src="/images/stories/death-at-pukeko-bay.jpg"
                    alt="Death at Pūkeko Bay coastal bach illustration"
                    fill
                    sizes="(max-width: 1024px) 100vw, 440px"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center gap-3.5 bg-[#fbf5e7] p-4 text-[#14262b]">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 border-[#113942]">
                    <Image unoptimized
                      src="/images/portrait-aunty-sue.jpg"
                      alt="Aunty Sue portrait"
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-[0.16em] text-[#c93b2b] uppercase">
                      Starring your real guests
                    </p>
                    <p
                      style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                      className="truncate text-lg font-bold text-[#113942]"
                    >
                      Aunty Sue Brightwater
                    </p>
                    <p className="truncate text-xs text-[#4b6066]">
                      Prize rose grower. Grammar police. Prime suspect.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Travel Poster Story Cards */}
      <section className="px-6 py-14 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#c93b2b] uppercase">Four iconic NZ settings</p>
            <h2
              style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
              className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[#113942] sm:text-4xl"
            >
              Pick your Kiwi mystery
            </h2>
          </div>
          <p className="text-sm font-semibold text-[#4b6066]">6 to 20 guests · Ready in 10 minutes</p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {stories.map((s) => (
            <div
              key={s.id}
              className="overflow-hidden rounded-xl border-2 border-[#113942]/15 bg-[#fffdf8] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image unoptimized src={s.image} alt={s.alt} fill sizes="(max-width: 768px) 100vw, 480px" className="object-cover" />
                <span className="absolute top-3 left-3 rounded-full bg-[#113942]/90 px-3 py-1 text-[11px] font-bold tracking-wider text-[#e5ab3a] uppercase">
                  {s.eyebrow}
                </span>
              </div>
              <div className="p-5">
                <h3
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                  className="text-2xl font-semibold text-[#113942]"
                >
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#465b61]">{s.tagline}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[#113942]/10 pt-3 text-xs font-bold">
                  <span className="text-[#c93b2b]">From NZ$19.99</span>
                  <span className="text-[#113942]">Explore story →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ticket-Stub Pricing Strip */}
      <section className="border-t-2 border-dashed border-[#113942]/20 bg-[#f1e6cf] px-6 py-12 sm:px-10">
        <div className="grid items-center gap-6 md:grid-cols-[1fr_auto_auto]">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#c93b2b] uppercase">About $2 a guest</p>
            <h2
              style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
              className="mt-1 text-3xl font-semibold text-[#113942]"
            >
              One kit, unlimited home printing
            </h2>
          </div>
          <div className="rounded-xl border-2 border-[#113942] bg-[#fffdf8] px-6 py-4 text-center">
            <p className="text-xs font-bold tracking-wider text-[#4b6066] uppercase">6–10 guests</p>
            <p style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }} className="text-3xl font-bold text-[#113942]">
              NZ$19.99
            </p>
          </div>
          <div className="rounded-xl border-2 border-[#c93b2b] bg-[#113942] px-6 py-4 text-center text-[#fbf5e7]">
            <p className="text-xs font-bold tracking-wider text-[#e5ab3a] uppercase">11–20 guests</p>
            <p style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }} className="text-3xl font-bold text-[#e5ab3a]">
              NZ$24.99
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
   CONCEPT 02 — AOTEAROA SUNDAY (LIGHT, AIRY CONTEMPORARY KIWI EDITORIAL)
   Fonts: Newsreader (crisp modern literary serif) + DM Sans
   Palette: Merino Linen (#f9f6f0), Kauri Bush Ink (#1b352c),
            Tōtara Clay (#b54d30), Harakeke Flax Sage (#e4ebe3)
   ============================================================================ */
function ConceptSunday({ stories }: { stories: StoryCardData[] }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-dm-sans), sans-serif",
        backgroundColor: "#f9f6f0",
        color: "#1b352c",
      }}
    >
      {/* Airy Editorial Header */}
      <div className="flex items-center justify-between border-b border-[#1b352c]/12 bg-[#f9f6f0] px-6 py-4 sm:px-10">
        <div className="flex items-center gap-2.5">
          <FernMark className="h-5 w-5 shrink-0 text-[#1b352c]" />
          <ConceptBrand
            fontFamily="var(--font-newsreader), Georgia, serif"
            color="#1b352c"
            taglineColor="#6d5348"
            weight="font-medium"
          />
        </div>
        <div className="hidden items-center gap-7 text-sm font-medium text-[#1b352c]/75 sm:flex">
          <span>The Stories</span>
          <span>How it works</span>
          <span>Pricing</span>
          <span className="rounded-md bg-[#1b352c] px-4 py-2 text-xs font-semibold tracking-wide text-[#f9f6f0]">
            Personalise a kit
          </span>
        </div>
      </div>

      {/* Bright Light-Mode Hero */}
      <section className="px-6 py-14 sm:px-10 sm:py-18">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-[#b54d30] uppercase">
              Aotearoa New Zealand · Dinner Party Mysteries
            </p>
            <h1
              style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
              className="mt-4 text-5xl leading-[1.04] font-normal tracking-[-0.025em] text-[#1b352c] sm:text-6xl"
            >
              Starring your family.{" "}
              <span className="italic text-[#b54d30]">Written in minutes.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#465a52] sm:text-lg">
              Personalised murder mystery kits crafted around your real guests — their photos, jobs, quirks and family in-jokes. Designed for Kiwi dining tables, ready to print tonight.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="rounded-md bg-[#1b352c] px-6 py-3.5 text-sm font-semibold text-[#f9f6f0]">
                Browse the 4 stories
              </span>
              <span className="rounded-md border border-[#1b352c]/30 bg-white px-6 py-3.5 text-sm font-semibold text-[#1b352c]">
                Download free sample
              </span>
            </div>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-[#1b352c]/12 pt-5 text-xs">
              <div>
                <p className="font-bold text-[#1b352c]">From NZ$19.99</p>
                <p className="mt-0.5 text-[#5b6f66]">One payment per party</p>
              </div>
              <div>
                <p className="font-bold text-[#1b352c]">6 to 20 guests</p>
                <p className="mt-0.5 text-[#5b6f66]">2–2.5 hours play time</p>
              </div>
              <div>
                <p className="font-bold text-[#1b352c]">Editable after</p>
                <p className="mt-0.5 text-[#5b6f66]">Tweak names &amp; bios</p>
              </div>
            </div>
          </div>

          {/* Sunlit Editorial Photo + Booklet Pair */}
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-[#1b352c]/12 bg-white p-3 shadow-xl">
              <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl">
                <Image unoptimized
                  src="/images/dinner-party.jpg"
                  alt="Friends and family laughing around a candlelit Kiwi dining table"
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-4 rounded-xl bg-[#f3efe6] p-3.5">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-white shadow-sm">
                    <Image unoptimized
                      src="/images/portrait-aunty-sue.jpg"
                      alt="Aunty Sue portrait"
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p
                      style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                      className="text-base font-medium text-[#1b352c]"
                    >
                      Aunty Sue Brightwater
                    </p>
                    <p className="text-xs italic text-[#5b6f66]">“Prize rose grower. Grammar police. Suspect.”</p>
                  </div>
                </div>
                <span className="hidden rounded-full bg-[#e4ebe3] px-3 py-1 text-[11px] font-semibold text-[#1b352c] sm:inline">
                  Guest booklet
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Harakeke Sage Story Gallery */}
      <section className="border-y border-[#1b352c]/10 bg-[#e9efe8] px-6 py-14 sm:px-10">
        <div className="max-w-xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#b54d30] uppercase">The Collection</p>
          <h2
            style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
            className="mt-2 text-4xl font-normal tracking-[-0.02em] text-[#1b352c]"
          >
            Four settings every Kiwi knows
          </h2>
        </div>

        <div className="mt-9 grid gap-7 md:grid-cols-2">
          {stories.map((s) => (
            <div key={s.id} className="overflow-hidden rounded-2xl border border-[#1b352c]/10 bg-white shadow-sm">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image unoptimized src={s.image} alt={s.alt} fill sizes="(max-width: 768px) 100vw, 480px" className="object-cover" />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between text-xs font-semibold tracking-[0.14em] text-[#b54d30] uppercase">
                  <span>{s.eyebrow}</span>
                  <span className="text-[#5b6f66]">{s.min}–{s.max} guests</span>
                </div>
                <h3
                  style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  className="mt-2 text-2xl font-medium text-[#1b352c]"
                >
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4f635a]">{s.tagline}</p>
                <p className="mt-4 text-xs font-semibold text-[#1b352c] underline decoration-[#b54d30]/50 underline-offset-4">
                  Read the story &amp; cast →
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Minimalist Pricing */}
      <section className="px-6 py-14 sm:px-10">
        <div className="mx-auto grid max-w-4xl items-center gap-8 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#b54d30] uppercase">Simple Pricing</p>
            <h2
              style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
              className="mt-2 text-4xl font-normal text-[#1b352c]"
            >
              About $2 a guest, ready in minutes.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4f635a]">
              Includes character booklets, invitations, local newspaper, evidence &amp; vote cards, name tags and host guide — plus post-purchase editing.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#1b352c]/15 bg-white p-6">
              <p className="text-xs font-semibold text-[#5b6f66]">6–10 guests</p>
              <p style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }} className="mt-2 text-4xl text-[#1b352c]">
                NZ$19.99
              </p>
            </div>
            <div className="rounded-2xl bg-[#1b352c] p-6 text-[#f9f6f0]">
              <p className="text-xs font-semibold text-[#d4e0d8]">11–20 guests</p>
              <p style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }} className="mt-2 text-4xl text-[#f9f6f0]">
                NZ$24.99
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
   CONCEPT 03 — BACH WEEKEND INDIE (PLAYFUL, PUNCHY MODERN KIWI INDIE)
   Fonts: Bricolage Grotesque (bold expressive sans) + DM Sans + Caveat notes
   Palette: Tūī Forest (#1d4d3a), Buttercup Gold (#f2bc3d),
            Pōhutukawa Red (#c7352b), Pavlova Cream (#fdf9f0), Feijoa Tint (#e5efd8)
   ============================================================================ */
function ConceptIndie({ stories }: { stories: StoryCardData[] }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-dm-sans), sans-serif",
        backgroundColor: "#fdf9f0",
        color: "#1e1a16",
      }}
    >
      {/* Punchy Indie Nav */}
      <div className="flex items-center justify-between border-b-2 border-[#1e1a16] bg-[#fdf9f0] px-6 py-3.5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#1e1a16] bg-[#f2bc3d] text-[#1e1a16] shadow-[2px_2px_0_#1e1a16]">
            <FernMark className="h-4 w-4" />
          </span>
          <ConceptBrand
            fontFamily="var(--font-bricolage), sans-serif"
            color="#1e1a16"
            taglineColor="#1d4d3a"
            weight="font-extrabold"
            tracking="tracking-[-0.03em]"
          />
        </div>
        <div className="hidden items-center gap-5 text-sm font-bold text-[#1e1a16] sm:flex">
          <span>Stories</span>
          <span>How it works</span>
          <span>Pricing</span>
          <span className="rounded-lg border-2 border-[#1e1a16] bg-[#1d4d3a] px-4 py-2 text-xs font-bold text-[#fdf9f0] shadow-[3px_3px_0_#1e1a16]">
            Make your game
          </span>
        </div>
      </div>

      {/* Playful Tactile Hero */}
      <section className="relative overflow-hidden bg-[#1d4d3a] px-6 py-14 text-[#fdf9f0] sm:px-10 sm:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1e1a16] bg-[#f2bc3d] px-3.5 py-1 text-xs font-extrabold text-[#1e1a16] shadow-[2px_2px_0_#1e1a16]">
              <FernMark className="h-3.5 w-3.5" />
              <span>Made in Aotearoa · From NZ$19.99</span>
            </span>
            <h1
              style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
              className="mt-5 text-4xl leading-[1.03] font-extrabold tracking-[-0.03em] text-[#fdf9f0] sm:text-6xl"
            >
              Turn your mates into prime suspects.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#fdf9f0]/90 sm:text-lg">
              Personalised Kiwi murder mystery party kits starring your real guests — their faces, jobs, habits and legendary family in-jokes. Print tonight, play over dinner.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <span className="rounded-xl border-2 border-[#1e1a16] bg-[#f2bc3d] px-6 py-3.5 text-sm font-extrabold text-[#1e1a16] shadow-[4px_4px_0_#1e1a16]">
                Pick a Kiwi story →
              </span>
              <span className="rounded-xl border-2 border-[#fdf9f0]/60 px-6 py-3.5 text-sm font-bold text-[#fdf9f0]">
                Peek at a sample PDF
              </span>
            </div>
            <p
              style={{ fontFamily: "var(--font-caveat), cursive" }}
              className="mt-5 text-2xl text-[#f2bc3d]"
            >
              ↑ Around $2 a guest — tweak names &amp; bios anytime after purchase!
            </p>
          </div>

          {/* Polaroid Scrapbook Stack */}
          <div className="relative mx-auto w-full max-w-sm">
            <p
              style={{ fontFamily: "var(--font-caveat), cursive" }}
              className="mb-2 text-right text-2xl text-[#f2bc3d]"
            >
              Real guest faces on every booklet ↓
            </p>
            <div className="relative -rotate-2 rounded-2xl border-2 border-[#1e1a16] bg-[#fdf9f0] p-5 text-[#1e1a16] shadow-[8px_8px_0_#112b20]">
              {/* Masking tape strip */}
              <div className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 rounded-xs bg-[#f2bc3d]/85 opacity-90 shadow-xs" />
              <div className="flex items-start gap-4">
                <div className="relative h-24 w-24 shrink-0 rotate-2 overflow-hidden rounded-xl border-2 border-[#1e1a16] bg-white">
                  <Image unoptimized
                    src="/images/portrait-aunty-sue.jpg"
                    alt="Aunty Sue portrait"
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <span className="inline-block rounded bg-[#c7352b] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-white uppercase">
                    Suspect #01
                  </span>
                  <h2
                    style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
                    className="mt-1 text-2xl leading-tight font-extrabold text-[#1e1a16]"
                  >
                    Aunty Sue Brightwater
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#544d46]">
                    Prize rose grower. Grammar police. Suspect.
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#38322c]">
                Everyone heard you threaten Des&apos;s prized charter boat with your secateurs before the lights went out...
              </p>
              <div className="mt-4 rounded-xl border-2 border-[#1e1a16] bg-[#e5efd8] p-3 text-xs font-bold text-[#1d4d3a]">
                🤫 Keep secret: you weren&apos;t in the kitchen at 8:31 pm.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bold Kiwi Story Cards */}
      <section className="px-6 py-14 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              style={{ fontFamily: "var(--font-caveat), cursive" }}
              className="text-2xl font-bold text-[#c7352b]"
            >
              Four original Aotearoa mysteries
            </p>
            <h2
              style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
              className="text-3xl font-extrabold tracking-[-0.03em] text-[#1e1a16] sm:text-4xl"
            >
              Choose your party setting
            </h2>
          </div>
          <span className="rounded-full border-2 border-[#1e1a16] bg-[#e5efd8] px-3.5 py-1 text-xs font-extrabold text-[#1d4d3a]">
            6 to 20 guests · Zero gore
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {stories.map((s) => (
            <div
              key={s.id}
              className="overflow-hidden rounded-2xl border-2 border-[#1e1a16] bg-white shadow-[5px_5px_0_#1e1a16] transition hover:-translate-y-0.5"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden border-b-2 border-[#1e1a16]">
                <Image unoptimized src={s.image} alt={s.alt} fill sizes="(max-width: 768px) 100vw, 480px" className="object-cover" />
                <span className="absolute bottom-3 left-3 rounded-lg border-2 border-[#1e1a16] bg-[#fdf9f0] px-2.5 py-1 text-[11px] font-extrabold text-[#1e1a16]">
                  {s.eyebrow}
                </span>
              </div>
              <div className="p-5">
                <h3
                  style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
                  className="text-2xl font-extrabold tracking-[-0.02em] text-[#1e1a16]"
                >
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4f4740]">{s.tagline}</p>
                <div className="mt-4 flex items-center justify-between text-xs font-extrabold">
                  <span className="rounded bg-[#f2bc3d]/45 px-2.5 py-1 text-[#1e1a16]">
                    {s.min}–{s.max} guests · From NZ$19.99
                  </span>
                  <span className="text-[#c7352b]">See story →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Playful Pricing Band */}
      <section className="border-t-2 border-[#1e1a16] bg-[#e5efd8] px-6 py-12 sm:px-10">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div>
            <p style={{ fontFamily: "var(--font-caveat), cursive" }} className="text-2xl font-bold text-[#c7352b]">
              Sweet as pricing
            </p>
            <h2 style={{ fontFamily: "var(--font-bricolage), sans-serif" }} className="text-3xl font-extrabold text-[#1e1a16]">
              One payment. Print as many as you like.
            </h2>
          </div>
          <div className="flex gap-4">
            <div className="rounded-xl border-2 border-[#1e1a16] bg-white px-5 py-4 text-center shadow-[4px_4px_0_#1e1a16]">
              <p className="text-xs font-bold text-[#544d46]">6–10 guests</p>
              <p style={{ fontFamily: "var(--font-bricolage), sans-serif" }} className="text-3xl font-extrabold text-[#1d4d3a]">
                NZ$19.99
              </p>
            </div>
            <div className="rounded-xl border-2 border-[#1e1a16] bg-[#f2bc3d] px-5 py-4 text-center shadow-[4px_4px_0_#1e1a16]">
              <p className="text-xs font-bold text-[#1e1a16]">11–20 guests</p>
              <p style={{ fontFamily: "var(--font-bricolage), sans-serif" }} className="text-3xl font-extrabold text-[#1e1a16]">
                NZ$24.99
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-[#fdf9f0] px-6 py-4 text-center text-xs text-[#544d46]">
        <Link href="/" className="font-bold underline">
          ← Back to live homepage
        </Link>
      </div>
    </div>
  );
}
