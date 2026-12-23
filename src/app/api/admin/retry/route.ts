import { timingSafeEqual } from "crypto";
import { after } from "next/server";
import { getStore } from "@/lib/store";
import { processOrder } from "@/lib/pipeline";
import { sendKitEmail } from "@/lib/email";

export const maxDuration = 300; // Hobby plan maximum; can go up to 800 on Pro

function validAdminKey(provided: string) {
  const expected = process.env.ADMIN_KEY;
  if (!expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Admin actions: retry a kit, resend the email, or mark refunded. */
export async function POST(request: Request) {
  const form = await request.formData();
  if (!validAdminKey(String(form.get("key") ?? "")))
    return new Response("Unauthorised", { status: 401 });
  const id = String(form.get("order_id"));
  const action = String(form.get("action"));
  const store = getStore();
  const order = await store.getOrder(id);
  if (!order) return new Response("Not found", { status: 404 });

  if (action === "retry") {
    await store.updateOrder(id, { status: "paid", attempts: 0, error: undefined, generation: undefined });
    after(() => processOrder(id).catch(console.error));
  } else if (action === "resend") {
    await sendKitEmail(order);
  } else if (action === "refunded") {
    await store.updateOrder(id, { status: "refunded" });
  }
  return Response.redirect(new URL(`/admin?key=${encodeURIComponent(String(form.get("key")))}`, request.url), 303);
}
