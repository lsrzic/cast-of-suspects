import { getStore } from "@/lib/store";
import { processOrder } from "@/lib/pipeline";
import { sendReminderEmail, sendReviewRequestEmail } from "@/lib/email";

export const maxDuration = 300; // Hobby plan maximum; can go up to 800 on Pro

const DAY = 24 * 60 * 60 * 1000;

function nzToday() {
  // YYYY-MM-DD in New Zealand time
  return new Date().toLocaleDateString("en-CA", { timeZone: "Pacific/Auckland" });
}
const addDays = (iso: string, n: number) => new Date(new Date(`${iso}T12:00:00Z`).getTime() + n * DAY).toISOString().slice(0, 10);

/**
 * Runs every 10 minutes (vercel.json). Retries kits that didn't finish, sends the
 * reminder the day before the party and a review request the day after, and
 * deletes guest photos and details 30 days after the party.
 */
export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`)
    return new Response("Unauthorised", { status: 401 });

  const store = getStore();
  const log: string[] = [];

  // 1. Unfinished kits: paid but not started, or stuck generating for 15+ minutes.
  const pending = await store.listOrders(["paid", "generating"]);
  for (const o of pending) {
    const stale = Date.now() - new Date(o.updated_at).getTime() > 15 * 60 * 1000;
    if (o.status === "paid" || stale) {
      const r = await processOrder(o.id);
      log.push(`${o.id}: ${r.status}`);
    }
  }

  // 2. Emails and clean-up for delivered orders.
  const today = nzToday();
  const delivered = await store.listOrders(["delivered", "refunded"]);
  for (const o of delivered) {
    const date = o.customisation.party_date;
    if (!date) continue;
    if (o.status === "delivered" && !o.reminder_sent && today === addDays(date, -1)) {
      await sendReminderEmail(o);
      await store.updateOrder(o.id, { reminder_sent: true });
      log.push(`${o.id}: reminder`);
    }
    if (o.status === "delivered" && !o.review_request_sent && today >= addDays(date, 1) && today <= addDays(date, 7)) {
      await sendReviewRequestEmail(o);
      await store.updateOrder(o.id, { review_request_sent: true });
      log.push(`${o.id}: review request`);
    }
    if (!o.personal_data_deleted && today >= addDays(date, 30)) {
      await store.deleteFiles("photos", o.guests.map((g) => g.photo_key).filter((k): k is string => !!k));
      await store.deleteFiles("kits", [...(o.kit_files ?? []).map((f) => f.key), `${o.id}/kit.json`]);
      await store.updateOrder(o.id, {
        personal_data_deleted: true,
        kit_files: [],
        guests: o.guests.map((g) => ({ ...g, name: "deleted", job: "", hobby: "", habit: "", in_joke: "", photo_key: undefined })),
        customisation: { ...o.customisation, party_address: "", extra_family_details: "", invite_message: "" },
      });
      log.push(`${o.id}: personal data deleted`);
    }
  }
  return Response.json({ ok: true, log });
}
