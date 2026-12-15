import { timingSafeEqual } from "crypto";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import { kitUrl } from "@/lib/email";
import { launchReadiness } from "@/lib/readiness";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

function validAdminKey(provided: string) {
  const expected = process.env.ADMIN_KEY;
  if (!expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default function AdminPage(props: PageProps<"/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Suspense fallback={<p>Loading...</p>}>
        <Orders searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Orders({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const sp = await searchParams;
  const key = typeof sp.key === "string" ? sp.key : "";
  if (!validAdminKey(key)) return <p>Not allowed.</p>;

  const orders = (
    await getStore().listOrders(["needs_review", "failed", "paid", "generating", "delivered", "pending_payment", "refunded"])
  ).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const attention = orders.filter((o) => o.status === "needs_review" || o.status === "failed");

  const Action = ({ id, action, label }: { id: string; action: string; label: string }) => (
    <form action="/api/admin/retry" method="post" className="inline">
      <input type="hidden" name="key" value={key} />
      <input type="hidden" name="order_id" value={id} />
      <input type="hidden" name="action" value={action} />
      <button className="rounded border border-plum px-2 py-1 text-xs font-bold text-plum hover:bg-plum hover:text-white">{label}</button>
    </form>
  );

  return (
    <>
      <h2 className="font-display text-2xl text-plum">Launch checklist</h2>
      <ul className="mt-2 mb-8 space-y-1 text-sm">
        {launchReadiness().map((i) => (
          <li key={i.key} className={i.ok ? "text-green-800" : i.blocking ? "font-bold text-red-700" : "text-muted"}>
            {i.ok ? "✓" : "✗"} {i.label}
            {!i.ok && i.blocking ? " (needed before orders open)" : ""}
          </li>
        ))}
      </ul>
      <h1 className="font-display text-4xl text-plum">Orders</h1>
      <p className="mt-2 text-muted">
        {orders.filter((o) => o.status === "delivered").length} delivered · {attention.length} need attention ·{" "}
        NZ${(orders.filter((o) => ["delivered", "paid", "generating", "needs_review"].includes(o.status)).reduce((s, o) => s + o.amount_cents, 0) / 100).toFixed(2)} taken
      </p>
      <table className="mt-6 w-full text-left text-sm">
        <thead className="border-b border-line">
          <tr>
            <th className="py-2">Created</th>
            <th>Status</th>
            <th>Email</th>
            <th>Story</th>
            <th>Guests</th>
            <th>Party</th>
            <th>Problem</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-line align-top">
              <td className="py-2">{o.created_at.slice(0, 16).replace("T", " ")}</td>
              <td className={o.status === "needs_review" ? "font-bold text-red-700" : ""}>{o.status}</td>
              <td>{o.email}</td>
              <td>{o.story_id}</td>
              <td>{o.guests.length}</td>
              <td>{o.customisation.party_date}</td>
              <td className="max-w-xs text-xs text-muted">{o.error}</td>
              <td className="space-x-1 whitespace-nowrap">
                {o.status !== "pending_payment" && <Action id={o.id} action="retry" label="Rebuild" />}
                {o.status === "delivered" && <Action id={o.id} action="resend" label="Resend email" />}
                {o.status !== "refunded" && <Action id={o.id} action="refunded" label="Mark refunded" />}
                {o.status === "delivered" && (
                  <a className="text-xs underline" href={kitUrl(o.id)}>
                    View kit
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
