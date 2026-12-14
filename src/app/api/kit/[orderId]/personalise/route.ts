import { checkToken } from "@/lib/email";
import { KitPersonalisationSchema } from "@/lib/kit-personalise";
import { personaliseOrderKit } from "@/lib/pipeline";

export const maxDuration = 300;

/** Saves post-purchase edits (character names, descriptions, party/newspaper text) and rebuilds PDFs. */
export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const token = new URL(request.url).searchParams.get("t");
  if (!checkToken(orderId, token)) {
    return Response.json({ error: "Link not valid" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = KitPersonalisationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid personalisation edits" }, { status: 400 });
  }

  try {
    const { order } = await personaliseOrderKit(orderId, parsed.data);
    return Response.json({ ok: true, kit_files: order.kit_files ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not update kit";
    return Response.json({ error: message }, { status: 400 });
  }
}
