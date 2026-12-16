import { randomUUID } from "crypto";
import { after } from "next/server";
import { OrderInputSchema } from "@/lib/order-input";
import { getEngine, priceForGuests } from "@/lib/engines";
import { getStore } from "@/lib/store";
import { createCheckout, stripeEnabled } from "@/lib/payments";
import { castRoles, CastingError } from "@/lib/casting";
import { resolveEngine } from "@/lib/engines";
import { downloadToken } from "@/lib/email";
import { processOrder } from "@/lib/pipeline";
import type { Order } from "@/lib/types";
import { blockingGaps } from "@/lib/readiness";

export const maxDuration = 300;

const MAX_PHOTO_BYTES = 600_000;

/** Creates an order from the form, saves photos, and returns where to pay. */
export async function POST(request: Request) {
  const gaps = blockingGaps();
  if (gaps.length) {
    console.error(`Orders paused, missing: ${gaps.join("; ")}`);
    return Response.json(
      { error: "We're putting the finishing touches on the shop and aren't taking orders just yet. Please check back soon!" },
      { status: 503 },
    );
  }

  const form = await request.formData();
  const raw = form.get("order");
  if (typeof raw !== "string") return Response.json({ error: "Missing order" }, { status: 400 });

  let parsed;
  try {
    parsed = OrderInputSchema.safeParse(JSON.parse(raw));
  } catch {
    return Response.json({ error: "Invalid order" }, { status: 400 });
  }
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid order" }, { status: 400 });
  }
  const input = parsed.data;
  const engine = getEngine(input.story_id);
  if (!engine) return Response.json({ error: "Unknown story" }, { status: 400 });
  if (input.guests.length < engine.players.min || input.guests.length > engine.players.max)
    return Response.json({ error: `This story needs ${engine.players.min} to ${engine.players.max} guests.` }, { status: 400 });
  const ids = new Set(input.guests.map((g) => g.id));
  if (ids.size !== input.guests.length) return Response.json({ error: "Duplicate guests" }, { status: 400 });
  const killerId = input.customisation.killer_guest_id;
  if (killerId !== "random") {
    const k = input.guests.find((g) => g.id === killerId);
    if (!k) return Response.json({ error: "Please pick the killer from your guest list" }, { status: 400 });
    k.protected_from_killer = false;
  }

  const id = randomUUID();
  const now = new Date().toISOString();
  const order: Order = {
    id,
    created_at: now,
    updated_at: now,
    status: "pending_payment",
    email: input.email,
    story_id: input.story_id,
    customisation: input.customisation,
    guests: input.guests,
    amount_cents: priceForGuests(input.guests.length, !!input.customisation.custom_setting),
    currency: "nzd",
    attempts: 0,
  };

  // Catch casting problems now, before the customer pays.
  try {
    castRoles(resolveEngine(engine, order.customisation), order.guests, order.customisation, order.id);
  } catch (e) {
    if (e instanceof CastingError) return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }

  const store = getStore();
  for (const g of order.guests) {
    const file = form.get(`photo_${g.id}`);
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_PHOTO_BYTES || file.type !== "image/jpeg")
        return Response.json({ error: `Photo for ${g.name} is too big or not a JPEG` }, { status: 400 });
      const key = `${id}/${g.id}.jpg`;
      await store.putFile("photos", key, Buffer.from(await file.arrayBuffer()), "image/jpeg");
      g.photo_key = key;
    }
  }

  await store.createOrder(order);

  if (stripeEnabled()) {
    const { url, sessionId } = await createCheckout(order);
    await store.updateOrder(id, { stripe_session_id: sessionId });
    return Response.json({ url });
  }

  // No Stripe keys (local development): treat the order as paid straight away.
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_FREE_ORDERS !== "1")
    return Response.json({ error: "Payments aren't set up yet" }, { status: 503 });
  await store.updateOrder(id, { status: "paid" });
  after(() => processOrder(id).catch(console.error));
  return Response.json({ url: `/kit/${id}?t=${downloadToken(id)}&paid=1` });
}
