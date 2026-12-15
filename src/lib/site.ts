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

export const PRICING = {
  standardCents: 1999,
  largeCents: 2499,
  standardLabel: "NZ$19.99",
  largeLabel: "NZ$24.99",
  standardMaxGuests: 10,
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
