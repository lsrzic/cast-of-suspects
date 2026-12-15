// What the live site needs before it can safely take a customer's money.

export type ReadinessItem = { key: string; label: string; ok: boolean; blocking: boolean };

const set = (name: string) => !!process.env[name]?.trim();

export function launchReadiness(): ReadinessItem[] {
  return [
    { key: "stripe", label: "Stripe payments (STRIPE_SECRET_KEY)", ok: set("STRIPE_SECRET_KEY"), blocking: true },
    { key: "stripe_webhook", label: "Stripe webhook (STRIPE_WEBHOOK_SECRET)", ok: set("STRIPE_WEBHOOK_SECRET"), blocking: true },
    {
      key: "supabase",
      label: "Order storage (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)",
      ok: set("SUPABASE_URL") && set("SUPABASE_SERVICE_ROLE_KEY"),
      blocking: true,
    },
    {
      key: "writer",
      label: "AI writer (ANTHROPIC_API_KEY)",
      ok: set("ANTHROPIC_API_KEY") && process.env.WRITER !== "mock",
      blocking: true,
    },
    { key: "download_secret", label: "Private download links (DOWNLOAD_SECRET)", ok: set("DOWNLOAD_SECRET"), blocking: true },
    { key: "email", label: "Kit emails (RESEND_API_KEY and EMAIL_FROM)", ok: set("RESEND_API_KEY") && set("EMAIL_FROM"), blocking: false },
    { key: "admin_email", label: "Problem alerts (ADMIN_EMAIL)", ok: set("ADMIN_EMAIL"), blocking: false },
    { key: "cron", label: "Daily clean-up and reminders (CRON_SECRET)", ok: set("CRON_SECRET"), blocking: false },
    { key: "site_url", label: "Own domain (SITE_URL)", ok: set("SITE_URL"), blocking: false },
    {
      key: "business",
      label: "Business details for legal pages (BUSINESS_LEGAL_NAME, SUPPORT_EMAIL)",
      ok: set("BUSINESS_LEGAL_NAME") && set("SUPPORT_EMAIL"),
      blocking: false,
    },
  ];
}

/**
 * In production, refuse paid orders until everything a paid order depends on is set,
 * so nobody pays for a kit that can't be stored, written or downloaded safely.
 */
export function blockingGaps(): string[] {
  if (process.env.NODE_ENV !== "production" || process.env.ALLOW_FREE_ORDERS === "1") return [];
  return launchReadiness()
    .filter((i) => i.blocking && !i.ok)
    .map((i) => i.label);
}
