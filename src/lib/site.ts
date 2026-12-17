// Business details and canonical URL helper. Set env vars in Vercel before launch.

export function siteUrl(): string {
  const configured = process.env.SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prod) return `https://${prod.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

  const preview = process.env.VERCEL_URL?.trim();
  if (preview) return `https://${preview.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

  if (process.env.NODE_ENV === "production") return "https://whodunnit.nz";
  return "http://localhost:3000";
}

/**
 * Christmas sale. Set to false to go back to the normal prices.
 * The "normally" price shown next to the sale price must be one we have really charged,
 * so the bundle is compared with buying the four kits one at a time, not with a made-up "was" price.
 */
const CHRISTMAS_SALE = true;

const STORY_COUNT = 4;
const nzd = (cents: number) => `NZ$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

const singleCents = CHRISTMAS_SALE ? 999 : 1999;
const bundleCents = CHRISTMAS_SALE ? 2000 : 3900;

export const PRICING = {
  onSale: CHRISTMAS_SALE,
  saleName: "Christmas sale",
  /** One personalised kit, any story, 6 to 20 guests. */
  singleCents,
  singleLabel: nzd(singleCents),
  /** The price we normally charge for one kit, shown crossed out during the sale. */
  regularSingleLabel: "NZ$19.99",
  /** Every story, written for the same guests. */
  bundleCents,
  bundleLabel: nzd(bundleCents),
  storyCount: STORY_COUNT,
  /** What the bundle would cost bought one kit at a time, at today's price. */
  separateTotalLabel: nzd(singleCents * STORY_COUNT),
  bundleSavingLabel: nzd(singleCents * STORY_COUNT - bundleCents),
} as const;

export const SITE = {
  /** The wordmark, as it appears in the logo, titles and headings. */
  brand: "WHODUNNIT?",
  /** The same name in sentence case, for use inside running text. */
  brandInText: "Whodunnit?",
  tagline: "The Great Kiwi Murder Mystery",
  legalName: process.env.BUSINESS_LEGAL_NAME?.trim() || "Whodunnit?",
  nzbn: process.env.BUSINESS_NZBN?.trim() || "",
  email: process.env.SUPPORT_EMAIL?.trim() || "kits@whodunnit.nz",
  location: process.env.BUSINESS_LOCATION?.trim() || "Aotearoa New Zealand",
  updated: "14 December 2026",
};
