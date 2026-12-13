// Business details shown on legal pages. Set these in the hosting environment before launch.
export const SITE = {
  brand: "Cast of Suspects",
  legalName: process.env.BUSINESS_LEGAL_NAME ?? "[business owner's legal name or company]",
  nzbn: process.env.BUSINESS_NZBN ?? "",
  email: process.env.SUPPORT_EMAIL ?? "hello@example.com",
  location: process.env.BUSINESS_LOCATION ?? "New Zealand",
  updated: "13 December 2026",
};
