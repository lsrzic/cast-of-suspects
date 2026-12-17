import { Suspense } from "react";
import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import type { Order } from "@/lib/types";
import { getStore } from "@/lib/store";
import { checkToken, downloadToken, emailEnabled } from "@/lib/email";
import { getEngine } from "@/lib/engines";
import { hasCustomSetting, loadCustomEngine, orderTitle } from "@/lib/custom-setting";
import { getStoryArt } from "@/lib/story-art";
import { loadStoredKit } from "@/lib/pipeline";
import AutoRefresh from "@/components/AutoRefresh";
import ClearDraft from "@/components/ClearDraft";
import KitPersonaliser from "@/components/KitPersonaliser";

export const metadata: Metadata = { title: "Your kit", robots: { index: false } };

export default function KitPage(props: PageProps<"/kit/[orderId]">) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <Suspense fallback={<p className="text-muted">Loading your kit...</p>}>
        <Kit params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Kit({ params, searchParams }: Pick<PageProps<"/kit/[orderId]">, "params" | "searchParams">) {
  const { orderId } = await params;
  const sp = await searchParams;
  const t = typeof sp.t === "string" ? sp.t : null;
  if (!checkToken(orderId, t)) return <p>This link isn&apos;t valid. Please use the link in your email.</p>;

  const order = await getStore().getOrder(orderId);
  if (!order) return <p>We couldn&apos;t find this order. Please reply to your confirmation email and we&apos;ll sort it out.</p>;
  const e = getEngine(order.story_id);
  const title = orderTitle(order);
  const art = getStoryArt(order.story_id);
  const shouldClearDraft = sp.paid === "1" || order.status !== "pending_payment";

  const banner = (
    <>
      {shouldClearDraft && <ClearDraft storyId={order.story_id} />}
      <div className="bookplate mb-8">
        <div className="relative aspect-[16/7] w-full overflow-hidden bg-pounamu-dark">
          <Image src={art.image} alt={art.alt} fill sizes="(max-width: 768px) 100vw, 720px" className="object-cover" />
        </div>
      </div>
    </>
  );

  if (order.status === "pending_payment") {
    return (
      <>
        <AutoRefresh seconds={5} />
        {banner}
        <h1 className="font-display text-4xl text-pounamu">Confirming your payment...</h1>
        <p className="mt-4 text-muted">This page will update by itself.</p>
      </>
    );
  }
  if (order.status === "paid" || order.status === "generating") {
    const progress = order.progress;
    const step = progress?.step ?? "casting";
    const cast = progress?.cast ?? [];
    const written = cast.filter((c) => c.tagline).length;
    // One simple bar: casting, then booklets (most of the time), then checks and printing.
    const percent = {
      casting: 8,
      writing: 15 + Math.round((cast.length ? written / cast.length : 0) * 55),
      checking: 75,
      polishing: 85,
      printing: 95,
    }[step];
    const status = {
      casting: "Casting your guests...",
      writing: `Writing character booklets (${written} of ${cast.length || order.guests.length})...`,
      checking: "Checking every clue adds up...",
      polishing: "Polishing a few details...",
      printing: "Printing your PDFs...",
    }[step];
    return (
      <>
        <AutoRefresh seconds={4} />
        {shouldClearDraft && <ClearDraft storyId={order.story_id} />}
        <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">Thank you! Payment received</p>
        <h1 className="mt-1 font-display text-4xl text-pounamu">We&apos;re writing your kit</h1>
        <p className="mt-2 text-muted">{title}</p>

        <div
          className="mt-8 h-4 w-full overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Kit progress"
        >
          <div className="h-full rounded-full bg-pounamu transition-all duration-700" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-3 flex justify-between text-sm">
          <span className="font-bold">{status}</span>
          <span className="text-muted">{percent}%</span>
        </p>
        <p className="mt-6 leading-relaxed">
          This takes about 3 minutes. Your download will appear right here
          {emailEnabled() ? (
            <>
              , and we&apos;ll also email it to <strong>{order.email}</strong>
            </>
          ) : null}
          .
        </p>

        <BundleKits order={order} />

        {cast.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-2xl text-pounamu">Meet your cast</h2>
            <ul className="mt-4 space-y-3">
              {cast.map((c) => (
                <li key={c.guest_id} className={c.tagline ? "" : "text-muted"}>
                  <strong>{c.guest_name}</strong> plays <strong>{c.character_name}</strong>
                  {c.tagline ? <span className="block italic">&ldquo;{c.tagline}&rdquo;</span> : <span className="block text-sm">Writing...</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </>
    );
  }
  if (order.status === "needs_review" || order.status === "failed") {
    return (
      <>
        {banner}
        <h1 className="font-display text-4xl text-pounamu">Your kit needs a little extra care</h1>
        <p className="mt-4 leading-relaxed">
          Our checks spotted something we want a person to look at before your kit goes out. We&apos;ve been alerted and will email{" "}
          <strong>{order.email}</strong> within one working day. Sorry for the wait!
        </p>
      </>
    );
  }
  if (order.status === "refunded") return <p>This order was refunded.</p>;
  if (order.personal_data_deleted) return <p>This kit has been deleted, as promised, 30 days after the party.</p>;

  const storedKit = await loadStoredKit(order.id);
  const roles = (hasCustomSetting(order) && (await loadCustomEngine(order.id))) || e;
  const roleLabelFor = (roleId: string) =>
    (roles?.core_roles.find((r) => r.id === roleId)?.title ?? roles?.optional_roles.find((r) => r.id === roleId)?.title ?? "Suspect").replace(
      " (the killer)",
      "",
    );

  return (
    <>
      {banner}
      <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">All done</p>
      <h1 className="mt-1 font-display text-4xl text-pounamu">Your kit is ready</h1>
      <p className="mt-2 text-muted">{title}</p>
      <p className="mt-4 leading-relaxed">
        Your files are below.
        {order.email_sent ? (
          <>
            {" "}We&apos;ve also emailed the link to <strong>{order.email}</strong>.
          </>
        ) : null}
      </p>

      <ol className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Now", "Read the host guide, but stop at the solution page. Save that for the night."],
          ["A week before", "Send each guest their invitation, then their booklet a few days later. Both are in the guest files zip."],
          ["On the day", "Print the evidence pack and newspaper, and put each round's cards in its own envelope."],
        ].map(([when, what], i) => (
          <li key={when} className="rounded-xl border border-line bg-white/80 p-4 text-sm leading-relaxed">
            <span className="font-serif text-xs font-bold tracking-[0.14em] text-gold uppercase">
              {i + 1}. {when}
            </span>
            <span className="mt-1 block text-ink/85">{what}</span>
          </li>
        ))}
      </ol>

      {storedKit ? (
        <KitPersonaliser
          orderId={order.id}
          token={t!}
          initialFiles={order.kit_files ?? []}
          initialCharacters={storedKit.characters.map((ch) => ({
            guest_id: ch.guest_id,
            guest_name: order.guests.find((g) => g.id === ch.guest_id)?.name ?? ch.character_name,
            role_label: roleLabelFor(ch.role_id),
            character_name: ch.character_name,
            tagline: ch.tagline,
            intro: ch.intro,
            relationship_to_victim: ch.relationship_to_victim,
            costume_tip: ch.costume_tip,
            in_joke_moment: ch.in_joke_moment,
            invitation_teaser: ch.invitation_teaser,
          }))}
          initialShared={{
            title_line: storedKit.shared.title_line,
            opening_scene: storedKit.shared.opening_scene,
            newspaper: storedKit.shared.newspaper,
          }}
          initialParty={{
            dress_code: order.customisation.dress_code,
            party_date: order.customisation.party_date,
            party_time: order.customisation.party_time,
            party_address: order.customisation.party_address,
            host_name: order.customisation.host_name,
            invite_message: order.customisation.invite_message,
          }}
        />
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-xl border border-line bg-white shadow-sm">
          {(order.kit_files ?? []).map((f) => (
            <li key={f.key} className="flex items-center justify-between gap-4 p-4">
              <span className="font-bold text-ink">{f.label}</span>
              <a className="btn px-4 py-2 text-sm" href={`/api/download/${order.id}/${encodeURIComponent(f.name)}?t=${t}`}>
                Download
              </a>
            </li>
          ))}
        </ul>
      )}

      <BundleKits order={order} />

      <p className="mt-6 text-sm text-muted">
        This page stays available until 30 days after your party, so bookmark it.
      </p>
    </>
  );
}

/** All-stories bundle: links to the kits for the other stories, each with its own page. */
async function BundleKits({ order }: { order: Order }) {
  const others = (order.bundle_order_ids ?? []).filter((id) => id !== order.id);
  if (!others.length) return null;
  const store = getStore();
  const kits = (await Promise.all(others.map((id) => store.getOrder(id)))).filter((o): o is Order => !!o);
  const statusLabel = (o: Order) =>
    o.status === "delivered" ? "Ready" : o.status === "paid" || o.status === "generating" ? "Being written..." : o.status === "pending_payment" ? "Waiting for payment" : "Being checked";
  return (
    <section className="mt-10 rounded-xl border border-gold/40 bg-white/80 p-5">
      <h2 className="font-display text-2xl text-pounamu">Your other murder mysteries</h2>
      <p className="mt-1 text-sm text-muted">
        You bought every story, so the same guests star in each one. Every kit has its own page where you can edit names, bios and party details.
      </p>
      <ul className="mt-4 divide-y divide-line">
        {kits.map((o) => (
          <li key={o.id} className="flex items-center justify-between gap-4 py-3">
            <span>
              <span className="block font-bold text-ink">{orderTitle(o)}</span>
              <span className="text-sm text-muted">{statusLabel(o)}</span>
            </span>
            <Link className="btn px-4 py-2 text-sm" href={`/kit/${o.id}?t=${downloadToken(o.id)}`}>
              Open kit
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
