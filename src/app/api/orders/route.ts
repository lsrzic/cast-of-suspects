import { randomUUID } from "crypto";
import { after } from "next/server";
import { OrderInputSchema } from "@/lib/order-input";
import { ENGINES, getEngine, priceForOrder } from "@/lib/engines";
import { bundleCustomisation } from "@/lib/bundle";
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
    amount_cents: priceForOrder(input.bundle),
    currency: "nzd",
    attempts: 0,
  };

  // All-stories bundle: one order for each other story, paid for by this one.
  const siblings: Order[] = input.bundle
    ? ENGINES.filter((e) => e.id !== engine.id).map((e) => ({
        ...order,
        id: randomUUID(),
        story_id: e.id,
        customisation: bundleCustomisation(e, order.customisation),
        amount_cents: 0,
        bundle_parent_id: id,
      }))
    : [];
  if (siblings.length) order.bundle_order_ids = [id, ...siblings.map((o) => o.id)];

  // Catch casting problems now, before the customer pays.
  try {
    castRoles(resolveEngine(engine, order.customisation), order.guests, order.customisation, order.id);
  } catch (e) {
    if (e instanceof CastingError) return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }
  for (const sib of siblings) {
    const sibEngine = getEngine(sib.story_id)!;
    if (sib.guests.length < sibEngine.players.min || sib.guests.length > sibEngine.players.max)
      return Response.json({ error: `${sibEngine.title} needs ${sibEngine.players.min} to ${sibEngine.players.max} guests, so the all-stories bundle won't work for this party.` }, { status: 400 });
    try {
      castRoles(resolveEngine(sibEngine, sib.customisation), sib.guests, sib.customisation, sib.id);
    } catch (e) {
      if (e instanceof CastingError) return Response.json({ error: `${sibEngine.title}: ${e.message}` }, { status: 400 });
      throw e;
    }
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
  // The other stories share the guest list and photos (same photo keys) and wait for the main order's payment.
  for (const sib of siblings) {
    await store.createOrder({ ...sib, guests: order.guests.map((g) => ({ ...g })), bundle_order_ids: order.bundle_order_ids });
  }

  if (stripeEnabled()) {
    const { url, sessionId } = await createCheckout(order);
    await store.updateOrder(id, { stripe_session_id: sessionId });
    return Response.json({ url });
  }

  // No Stripe keys (local development): treat the order as paid straight away.
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_FREE_ORDERS !== "1")
    return Response.json({ error: "Payments aren't set up yet" }, { status: 503 });
  await store.updateOrder(id, { status: "paid" });
  for (const sib of siblings) await store.updateOrder(sib.id, { status: "paid" });
  after(() => Promise.allSettled([id, ...siblings.map((o) => o.id)].map((x) => processOrder(x).catch(console.error))));
  return Response.json({ url: `/kit/${id}?t=${downloadToken(id)}&paid=1` });
}
