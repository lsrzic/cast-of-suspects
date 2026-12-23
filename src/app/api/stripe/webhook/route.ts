import { after } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/payments";
import { getStore } from "@/lib/store";
import { processOrder } from "@/lib/pipeline";

export const maxDuration = 300; // Hobby plan maximum; can go up to 800 on Pro

/** Stripe tells us an order was paid; mark it and start building the kit. */
export async function POST(request: Request) {
  const sig = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) return new Response("Not configured", { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), sig, secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  const store = getStore();
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.order_id;
    // "no_payment_required" covers orders made free by a 100% promotion code.
    if (orderId && (session.payment_status === "paid" || session.payment_status === "no_payment_required")) {
      const order = await store.getOrder(orderId);
      if (order && order.status === "pending_payment") {
        // Only the webhook that wins this update starts generation, so a Stripe retry cannot start a second run.
        const paid = await store.compareAndSwap(orderId, order.updated_at, {
          status: "paid",
          amount_cents: session.amount_total ?? order.amount_cents,
        });
        if (paid) {
          // All-stories bundle: the other stories were paid for by this order.
          const ids = [orderId];
          for (const sibId of (order.bundle_order_ids ?? []).filter((x) => x !== orderId)) {
            const sib = await store.getOrder(sibId);
            if (sib?.status === "pending_payment" && sib.bundle_parent_id === orderId) {
              await store.updateOrder(sibId, { status: "paid" });
              ids.push(sibId);
            }
          }
          after(() => Promise.allSettled(ids.map((x) => processOrder(x).catch(console.error))));
        }
      }
    }
  }
  if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge;
    const orderId = charge.metadata?.order_id;
    const order = orderId ? await store.getOrder(orderId) : null;
    if (order) {
      for (const id of order.bundle_order_ids ?? [order.id]) {
        if (await store.getOrder(id)) await store.updateOrder(id, { status: "refunded" });
      }
    }
  }
  return Response.json({ received: true });
}
