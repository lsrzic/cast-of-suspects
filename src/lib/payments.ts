import Stripe from "stripe";
import type { Order } from "./types";
import { getEngine } from "./engines";
import { downloadToken } from "./email";

const SITE = process.env.SITE_URL ?? "http://localhost:3000";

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
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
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
          product_data: {
            name: `${engine.title}: personalised kit for ${order.guests.length} guests`,
            description: "Printable PDF kit, delivered by email.",
          },
        },
      },
    ],
    success_url: `${SITE}/kit/${order.id}?t=${downloadToken(order.id)}&paid=1`,
    cancel_url: `${SITE}/stories/${order.story_id}?cancelled=1`,
  });
  return { url: session.url!, sessionId: session.id };
}
