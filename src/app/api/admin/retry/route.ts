import { after } from "next/server";
import { getStore } from "@/lib/store";
import { processOrder } from "@/lib/pipeline";
import { sendKitEmail } from "@/lib/email";

export const maxDuration = 300; // Hobby plan maximum; can go up to 800 on Pro

/** Admin actions: retry a kit, resend the email, or mark refunded. */
export async function POST(request: Request) {
  const form = await request.formData();
  if (!process.env.ADMIN_KEY || form.get("key") !== process.env.ADMIN_KEY)
    return new Response("Unauthorised", { status: 401 });
  const id = String(form.get("order_id"));
  const action = String(form.get("action"));
  const store = getStore();
  const order = await store.getOrder(id);
  if (!order) return new Response("Not found", { status: 404 });

  if (action === "retry") {
    await store.updateOrder(id, { status: "paid", attempts: 0, error: undefined });
    after(() => processOrder(id).catch(console.error));
  } else if (action === "resend") {
    await sendKitEmail(order);
  } else if (action === "refunded") {
    await store.updateOrder(id, { status: "refunded" });
  }
  return Response.redirect(new URL(`/admin?key=${encodeURIComponent(String(form.get("key")))}`, request.url), 303);
}
