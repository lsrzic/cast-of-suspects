import { Suspense } from "react";
import Image from "next/image";
import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import { checkToken } from "@/lib/email";
import { getEngine, applyCustomisation } from "@/lib/engines";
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
  const title = e ? applyCustomisation(e.title_template, order.customisation) : "Your murder mystery";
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
    // Pipeline steps map onto four stages the customer sees.
    const stage = { casting: 0, writing: 1, checking: 2, polishing: 2, printing: 3 }[step];
    const steps = [
      "Casting your guests",
      stage > 1 ? "Writing every character booklet" : `Writing character booklets${cast.length ? ` (${written} of ${cast.length})` : ""}`,
      step === "polishing" ? "Polishing a few details" : "Checking every clue adds up",
      "Printing your PDFs",
    ];
    return (
      <>
        <AutoRefresh seconds={4} />
        {/* No big picture here, so the progress and cast are visible without scrolling. */}
        {shouldClearDraft && <ClearDraft storyId={order.story_id} />}
        <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">Thank you!</p>
        <h1 className="mt-1 font-display text-4xl text-pounamu">We&apos;re writing {title}</h1>
        <p className="mt-4 leading-relaxed">
          Your kit will be ready in about 3 minutes. Watch your cast come to life below, or close this page: we&apos;ll email it to{" "}
          <strong>{order.email}</strong> the moment it&apos;s done.
        </p>

        <ol className="mt-8 space-y-2">
          {steps.map((label, i) => (
            <li key={i} className={`flex items-center gap-3 ${i <= stage ? "" : "text-muted"}`}>
              <span aria-hidden className={i === stage ? "animate-pulse" : ""}>
                {i < stage ? "✓" : i === stage ? "●" : "○"}
              </span>
              <span className={i === stage ? "font-bold" : ""}>{label}</span>
            </li>
          ))}
        </ol>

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
  const roleLabelFor = (roleId: string) =>
    (e?.core_roles.find((r) => r.id === roleId)?.title ?? e?.optional_roles.find((r) => r.id === roleId)?.title ?? "Suspect").replace(
      " (the killer)",
      "",
    );

  return (
    <>
      {banner}
      <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">Your kit is ready</p>
      <h1 className="mt-1 font-display text-4xl text-pounamu">{title}</h1>
      <p className="mt-4 leading-relaxed">
        Start with the <strong>host guide</strong>: it explains what to send your guests and when. Don&apos;t read the solution at the back
        until the night!
      </p>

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

      <p className="mt-6 text-sm text-muted">
        This page stays available until 30 days after your party. We&apos;ve also emailed the link to {order.email}.
      </p>
    </>
  );
}
