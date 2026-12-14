import { getStore } from "@/lib/store";
import { checkToken } from "@/lib/email";

/** Streams one kit file to the customer, if their download link is valid. */
export async function GET(request: Request, { params }: { params: Promise<{ orderId: string; name: string }> }) {
  const { orderId, name } = await params;
  const token = new URL(request.url).searchParams.get("t");
  if (!checkToken(orderId, token)) return new Response("Link not valid", { status: 403 });

  const order = await getStore().getOrder(orderId);
  const file = order?.kit_files?.find((f) => f.name === name);
  if (!order || !file) return new Response("Not found", { status: 404 });
  const data = await getStore().getFile("kits", file.key);
  if (!data) return new Response("Not found", { status: 404 });

  const safeName = file.name.replace(/[\r\n"\\]/g, "_");
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": file.name.endsWith(".zip") ? "application/zip" : "application/pdf",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
