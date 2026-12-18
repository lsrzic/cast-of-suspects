import Stripe from "stripe";
import type { Order } from "./types";
import { getEngine } from "./engines";
import { downloadToken } from "./email";
import { siteUrl } from "./site";

export function stripeEnabled() {
  return !!process.env.STRIPE_SECRET_KEY;
}

let stripe: Stripe | null = null;
export function getStripe() {
  if (!stripe) stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  return stripe;
}

/** Creates a Stripe Checkout page for the order and returns its URL. */
export async function createCheckout(order: Order): Promise<{ url: string; sessionId: string }> {
  const engine = getEngine(order.story_id)!;
  const base = siteUrl();
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    allow_promotion_codes: true,
    customer_email: order.email,
    client_reference_id: order.id,
    metadata: { order_id: order.id },
    payment_intent_data: { metadata: { order_id: order.id } },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "nzd",
          unit_amount: order.amount_cents,
          product_data: order.bundle_order_ids
            ? {
                name: `All ${order.bundle_order_ids.length} murder mysteries: personalised kits for ${order.guests.length} guests`,
                description: `A printable PDF kit for every story, starting with ${engine.title}${order.customisation.custom_setting ? " (your own setting)" : ""}. Ready to download in minutes.`,
              }
            : {
                name: `${engine.title}${order.customisation.custom_setting ? " (your own setting)" : ""}: personalised kit for ${order.guests.length} guests`,
                description: "Printable PDF kit, ready to download in minutes.",
              },
        },
      },
    ],
    success_url: `${base}/kit/${order.id}?t=${downloadToken(order.id)}&paid=1`,
    cancel_url: `${base}/stories/${order.story_id}?cancelled=1`,
  });
  return { url: session.url!, sessionId: session.id };
}
