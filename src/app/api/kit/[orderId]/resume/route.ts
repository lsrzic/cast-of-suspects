import { after } from "next/server";
import { checkToken } from "@/lib/email";
import { processOrder } from "@/lib/pipeline";
import { getStore } from "@/lib/store";

export const maxDuration = 300; // Hobby plan maximum. The kit page calls this when a run has stalled.

/**
 * Continues a paid kit that isn't being written right now. Returns immediately;
 * the writing happens after the response, inside this function's time limit.
 * A run that already holds a fresh lock is left alone.
 */
export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const token = new URL(request.url).searchParams.get("t");
  if (!checkToken(orderId, token)) return new Response("Link not valid", { status: 403 });

  const order = await getStore().getOrder(orderId);
  if (!order) return new Response("Not found", { status: 404 });
  if (order.status !== "paid" && order.status !== "generating") return Response.json({ ok: true, skipped: true });

  after(() => processOrder(orderId).catch((err) => console.error("Resume failed", orderId, err)));
  return Response.json({ ok: true });
}
