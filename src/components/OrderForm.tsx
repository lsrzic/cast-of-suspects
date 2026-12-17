"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Customisable, Customisation, GuestInput } from "@/lib/types";
import { PRICING } from "@/lib/site";

type Guest = Omit<GuestInput, "photo_key"> & { photo?: Blob; photoUrl?: string };

const STEPS = ["Your guests", "Make it yours", "Party details", "Check and pay"] as const;

function stripPhoto(g: Guest): Omit<Guest, "photo" | "photoUrl"> {
  const copy = { ...g };
  delete copy.photo;
  delete copy.photoUrl;
  return copy;
}

const noop = () => () => {};

/** True when any of the optional guest details have been filled in. */
function hasExtras(g: Guest): boolean {
  return !!(
    g.habit.trim() ||
    g.in_joke.trim() ||
    g.character_name?.trim() ||
    g.character_notes?.trim() ||
    g.protected_from_killer ||
    g.prefers_small_role ||
    g.partner_guest_id
  );
}

/** "2026-12-24" → "Thursday 24 December 2026". */
function niceDate(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-NZ", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function newGuest(n: number): Guest {
  return {
    id: `g${n}`,
    name: "",
    character_name: "",
    character_notes: "",
    pronouns: "",
    age_band: "adult",
    job: "",
    hobby: "",
    habit: "",
    in_joke: "",
    protected_from_killer: false,
    prefers_small_role: false,
  };
}

/** Shrinks a photo to a 600px JPEG in the browser (also converts iPhone HEIC on Safari). */
async function toJpeg(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("Couldn't read that photo. Try a JPEG or PNG."));
      i.src = url;
    });
    const size = 600;
    const scale = Math.min(1, size / Math.min(img.width, img.height));
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    // centre-crop to a square
    const side = Math.min(w, h);
    const canvas = document.createElement("canvas");
    canvas.width = side;
    canvas.height = side;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, (w - side) / -2, (h - side) / -2, w, h);
    return await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Photo failed"))), "image/jpeg", 0.85));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function OrderForm({
  storyId,
  storyTitle,
  min,
  max,
  customisable,
  defaults,
  otherStoryTitles,
}: {
  storyId: string;
  storyTitle: string;
  min: number;
  max: number;
  customisable: Customisable[];
  defaults: Customisation;
  /** The other stories, for the all-stories bundle. */
  otherStoryTitles: string[];
}) {
  const draftKey = `cos-draft-${storyId}`;
  const [step, setStep] = useState(0);
  const [guests, setGuests] = useState<Guest[]>(() => Array.from({ length: min }, (_, i) => newGuest(i + 1)));
  const [c, setC] = useState<Customisation>(defaults);
  const [email, setEmail] = useState("");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // "Your own setting": the same tested plot, moved somewhere the customer describes.
  const [ownSetting, setOwnSetting] = useState(false);
  // All-stories bundle: a kit for every story, written for the same guests.
  const [bundle, setBundle] = useState(false);
  // Which guests show their optional extras. Guest 1 starts open so people see the examples.
  const [openExtras, setOpenExtras] = useState<Set<string>>(() => new Set(["g1"]));
  const toggleExtras = (id: string) =>
    setOpenExtras((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const today = useSyncExternalStore(
    noop,
    () => new Date().toLocaleDateString("en-CA"),
    () => "",
  );

  // A saved draft (without photos) from an earlier visit
  const savedDraft = useSyncExternalStore(
    noop,
    () => localStorage.getItem(draftKey),
    () => null,
  );
  const [draftDismissed, setDraftDismissed] = useState(false);
  const restoreDraft = () => {
    try {
      const d = JSON.parse(savedDraft ?? "null");
      if (d?.guests?.length) {
        setGuests(d.guests);
        setOpenExtras(new Set((d.guests as Guest[]).filter(hasExtras).map((g) => g.id)));
      }
      if (d?.c) setC({ ...defaults, ...d.c });
      if (d?.ownSetting) setOwnSetting(true);
      if (d?.email) setEmail(d.email);
    } catch {}
    setDraftDismissed(true);
  };
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!touched) return;
    localStorage.setItem(draftKey, JSON.stringify({ guests: guests.map(stripPhoto), c, email, ownSetting }));
  }, [guests, c, email, ownSetting, draftKey, touched]);

  const price = bundle ? PRICING.bundleLabel : PRICING.singleLabel;
  const set = <K extends keyof Customisation>(k: K, v: Customisation[K]) => setC((p) => ({ ...p, [k]: v }));

  /** Switches between the story's own setting and the customer's. Clears story-specific names they haven't changed. */
  const chooseOwnSetting = (own: boolean) => {
    setOwnSetting(own);
    setTouched(true);
    const keys = ["venue_name", "area_name", "dress_code"] as const;
    setC((p) => {
      const next = { ...p };
      for (const k of keys) {
        if (own && p[k] === defaults[k]) next[k] = "";
        if (!own && !p[k].trim()) next[k] = defaults[k];
      }
      return next;
    });
  };
  // A link like /stories/x/create?setting=own opens with "Your own setting" chosen.
  useEffect(() => {
    // Read once after hydration: the page is static, so the server can't see the query string.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (new URLSearchParams(window.location.search).get("setting") === "own") chooseOwnSetting(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const labelFor = (f: Customisable) => {
    if (!ownSetting) return f.label;
    if (f.key === "venue_name") return "Name of the place";
    if (f.key === "area_name") return "Town or area";
    if (f.key === "dress_code") return "Dress code (optional, we'll suggest one)";
    return f.label;
  };
  const helpFor = (f: Customisable) => {
    if (!ownSetting) return f.help;
    if (f.key === "venue_name") return "For example: Raglan Surf Club, or Mum and Dad's place.";
    if (f.key === "area_name") return "For example: Raglan.";
    if (f.key === "dress_code") return "Leave blank and we'll pick one that suits your setting.";
    return f.help;
  };
  const setGuest = (id: string, patch: Partial<Guest>) => setGuests((gs) => gs.map((g) => (g.id === id ? { ...g, ...patch } : g)));

  const addGuest = () => {
    if (guests.length >= max) return;
    const used = new Set(guests.map((g) => g.id));
    let n = 1;
    while (used.has(`g${n}`)) n++;
    setGuests([...guests, newGuest(n)]);
  };
  const removeGuest = (id: string) => {
    if (guests.length <= min) return;
    setGuests(guests.filter((g) => g.id !== id).map((g) => (g.partner_guest_id === id ? { ...g, partner_guest_id: undefined } : g)));
    if (c.killer_guest_id === id) set("killer_guest_id", "random");
  };

  const stepError = useMemo(() => {
    if (step === 0) {
      if (guests.some((g) => !g.name.trim())) return "Every guest needs a name.";
      if (guests.some((g) => !g.job.trim() || !g.hobby.trim())) return "Add a job and a hobby for every guest, it makes the characters much better.";
      if (guests.every((g) => g.protected_from_killer || g.age_band === "teen")) return "At least one adult guest must be allowed to be the killer.";
    }
    if (step === 1) {
      if (ownSetting && (c.custom_setting ?? "").trim().length < 15)
        return "Tell us a little more about your setting, so we can move the story there.";
      for (const f of customisable) {
        if (ownSetting && f.key === "dress_code") continue;
        if (!String(c[f.key] ?? "").trim()) return `Please fill in "${labelFor(f)}".`;
      }
    }
    if (step === 2) {
      if (!c.party_date) return "Please choose the party date.";
      if (today && c.party_date < today) return "That party date has already passed. Please pick an upcoming date.";
      if (!/^\S+@\S+\.\S+$/.test(email)) return "Please enter your email so we can send your kit.";
    }
    return "";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, guests, c, email, customisable, today, ownSetting]);

  const next = () => {
    if (stepError) return setError(stepError);
    setError("");
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async () => {
    if (!terms) return setError("Please accept the terms of sale.");
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      const payload = {
        story_id: storyId,
        email,
        accepted_terms: true,
        bundle,
        customisation: { ...c, custom_setting: ownSetting ? (c.custom_setting ?? "").trim() : "" },
        guests: guests.map((g) => ({ ...stripPhoto(g), partner_guest_id: g.partner_guest_id ?? "" })),
      };
      fd.set("order", JSON.stringify(payload));
      for (const g of guests) if (g.photo) fd.set(`photo_${g.id}`, new File([g.photo], `${g.id}.jpg`, { type: "image/jpeg" }));
      const res = await fetch("/api/orders", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setBusy(false);
    }
  };

  return (
    <div className="mt-2" onInput={() => setTouched(true)} onChange={() => setTouched(true)}>
      {savedDraft && !draftDismissed && !touched && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/60 bg-white p-4 text-sm shadow-sm">
          <span>You started personalising this story before. Pick up where you left off? (Photos need adding again.)</span>
          <span className="flex gap-2">
            <button type="button" className="btn px-3.5 py-1.5 text-xs" onClick={restoreDraft}>
              Restore
            </button>
            <button type="button" className="btn-ghost px-3.5 py-1.5 text-xs" onClick={() => setDraftDismissed(true)}>
              Start fresh
            </button>
          </span>
        </div>
      )}
      <ol className="mb-8 grid grid-cols-4 gap-2.5 text-xs font-bold sm:text-sm">
        {STEPS.map((s, i) => (
          <li
            key={s}
            className={`border-t-4 pt-2.5 transition ${
              i < step
                ? "border-gold text-plum"
                : i === step
                  ? "border-plum text-plum"
                  : "border-line text-muted"
            }`}
          >
            <span className="mr-1 font-serif">{i + 1}.</span>
            {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section>
          <p className="mb-6 leading-relaxed text-muted">
            Tell us about each guest. Only a name, job and hobby are needed. Add more if you like: the more you share, the funnier their
            character. Keep in-jokes kind, everyone will read them!
          </p>
          <div className="mb-6 rounded-xl border border-gold/50 bg-white p-4 text-sm leading-relaxed shadow-sm">
            {ownSetting ? (
              <>
                <span className="font-bold text-plum">Your own setting is on.</span> You&apos;ll describe your place and occasion in the next
                step, and we&apos;ll move {storyTitle} there.
              </>
            ) : (
              <>
                <span className="font-bold text-plum">Want it somewhere else?</span> In the next step you can move {storyTitle} to your own
                setting, like your rugby club or office party, at no extra cost.
              </>
            )}
          </div>
          <div className="space-y-6">
            {guests.map((g, i) => (
              <div
                key={g.id}
                className="rounded-xl border border-line bg-white/95 p-5 shadow-[0_8px_22px_-14px_rgba(31,25,35,0.16)] sm:p-6"
              >
                <div className="mb-4 flex items-center justify-between border-b border-line/70 pb-3">
                  <p className="font-display text-xl text-plum">
                    {g.name.trim() ? g.name : `Guest ${i + 1}`}
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-xs font-bold tracking-[0.14em] text-gold uppercase">
                      Suspect {String(i + 1).padStart(2, "0")}
                    </span>
                    {guests.length > min && (
                      <button type="button" onClick={() => removeGuest(g.id)} className="text-sm text-muted transition hover:text-crimson">
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
                  <label className="group flex h-[120px] w-[120px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-line bg-paper text-center text-xs text-muted transition hover:border-plum hover:bg-paper-deep/50">
                    {g.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={g.photoUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex flex-col items-center gap-1.5 px-2">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="text-gold transition group-hover:text-plum">
                          <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.2-1.8a1.5 1.5 0 0 1 1.25-.7h2.1a1.5 1.5 0 0 1 1.25.7L15.5 6h2A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-9Z" />
                          <circle cx="12" cy="13" r="3.2" />
                        </svg>
                        <span className="font-bold text-ink/75">Add photo</span>
                        <span className="text-[11px] text-muted">(optional)</span>
                      </span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const f = ev.target.files?.[0];
                        if (!f) return;
                        try {
                          const blob = await toJpeg(f);
                          setGuest(g.id, { photo: blob, photoUrl: URL.createObjectURL(blob) });
                        } catch (err) {
                          setError(err instanceof Error ? err.message : "Photo failed");
                        }
                      }}
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor={`${g.id}-name`} className="label">Name</label>
                      <input id={`${g.id}-name`} className="field" value={g.name} maxLength={40} onChange={(e) => setGuest(g.id, { name: e.target.value })} placeholder={i === 0 ? "Aunty Sue" : ""} />
                    </div>
                    <div>
                      <label htmlFor={`${g.id}-age`} className="label">Age</label>
                      <select id={`${g.id}-age`} className="field" value={g.age_band} onChange={(e) => setGuest(g.id, { age_band: e.target.value as Guest["age_band"] })}>
                        <option value="teen">Teen (16–19)</option>
                        <option value="adult">Adult</option>
                        <option value="older">Older adult</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`${g.id}-job`} className="label">Job (real or retired)</label>
                      <input id={`${g.id}-job`} className="field" value={g.job} maxLength={80} onChange={(e) => setGuest(g.id, { job: e.target.value })} placeholder={i === 0 ? "Primary teacher" : ""} />
                    </div>
                    <div>
                      <label htmlFor={`${g.id}-hobby`} className="label">Hobby or passion</label>
                      <input id={`${g.id}-hobby`} className="field" value={g.hobby} maxLength={80} onChange={(e) => setGuest(g.id, { hobby: e.target.value })} placeholder={i === 0 ? "Growing prize roses" : ""} />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleExtras(g.id)}
                  aria-expanded={openExtras.has(g.id)}
                  aria-controls={`${g.id}-extras`}
                  className="mt-4 flex w-full items-center justify-between gap-3 rounded-lg border border-line/80 bg-paper/60 px-4 py-2.5 text-left text-sm font-bold text-plum transition hover:border-plum/40"
                >
                  <span>
                    {openExtras.has(g.id) ? "Hide extra details" : `Add more about ${g.name.trim() || `guest ${i + 1}`}`}
                    <span className="ml-2 font-normal text-muted">
                      {hasExtras(g) && !openExtras.has(g.id) ? "(added)" : "(optional: habits, in-jokes, who can't be the killer)"}
                    </span>
                  </span>
                  <span aria-hidden="true" className={`text-gold transition ${openExtras.has(g.id) ? "rotate-45" : ""}`}>
                    +
                  </span>
                </button>
                {openExtras.has(g.id) && (
                  <div id={`${g.id}-extras`}>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor={`${g.id}-habit`} className="label">A famous habit (optional)</label>
                        <input id={`${g.id}-habit`} className="field" value={g.habit} maxLength={120} onChange={(e) => setGuest(g.id, { habit: e.target.value })} placeholder={i === 0 ? "Corrects everyone's grammar" : ""} />
                      </div>
                      <div>
                        <label htmlFor={`${g.id}-joke`} className="label">A kind in-joke about them (optional)</label>
                        <input id={`${g.id}-joke`} className="field" value={g.in_joke} maxLength={160} onChange={(e) => setGuest(g.id, { in_joke: e.target.value })} placeholder={i === 0 ? "The great pavlova collapse of 2019" : ""} />
                      </div>
                      <div>
                        <label htmlFor={`${g.id}-charname`} className="label">Preferred character name (optional)</label>
                        <input id={`${g.id}-charname`} className="field" value={g.character_name ?? ""} maxLength={60} onChange={(e) => setGuest(g.id, { character_name: e.target.value })} placeholder={i === 0 ? "Aunty Sue Brightwater (leave blank to invent one)" : "Leave blank to invent one"} />
                      </div>
                      <div>
                        <label htmlFor={`${g.id}-charnotes`} className="label">Character description or vibe (optional)</label>
                        <input id={`${g.id}-charnotes`} className="field" value={g.character_notes ?? ""} maxLength={280} onChange={(e) => setGuest(g.id, { character_notes: e.target.value })} placeholder={i === 0 ? "Dramatic, secretly competitive, brings her own secateurs" : "Any personality or backstory notes"} />
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={g.protected_from_killer} onChange={(e) => setGuest(g.id, { protected_from_killer: e.target.checked })} />
                        Can&apos;t be the killer
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={g.prefers_small_role} onChange={(e) => setGuest(g.id, { prefers_small_role: e.target.checked })} />
                        Prefers a smaller role
                      </label>
                      <label className="flex items-center gap-2">
                        Partner at the party:
                        <select
                          className="rounded border border-line bg-white px-2 py-1"
                          value={g.partner_guest_id ?? ""}
                          onChange={(e) => {
                            const pid = e.target.value || undefined;
                            setGuests((gs) =>
                              gs.map((x) => {
                                if (x.id === g.id) return { ...x, partner_guest_id: pid };
                                if (pid && x.id === pid) return { ...x, partner_guest_id: g.id };
                                if (x.partner_guest_id === g.id && x.id !== pid) return { ...x, partner_guest_id: undefined };
                                return x;
                              }),
                            );
                          }}
                        >
                          <option value="">None</option>
                          {guests
                            .filter((x) => x.id !== g.id)
                            .map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.name || `Guest ${guests.indexOf(x) + 1}`}
                              </option>
                            ))}
                        </select>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          {guests.length < max && (
            <button type="button" onClick={addGuest} className="btn-ghost mt-6">
              + Add a guest ({guests.length} of {max})
            </button>
          )}
        </section>
      )}

      {step === 1 && (
        <section className="space-y-5">
          <fieldset>
            <legend className="label mb-2">Where is it set?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { own: false, title: `Keep the ${storyTitle} setting`, detail: "Rename the place and the victim if you like.", extra: "Included" },
                {
                  own: true,
                  title: "Move it to your own setting",
                  detail: "Your rugby club, your office party, a 70s disco. Same tested plot, rewritten for your place.",
                  extra: "Included · no extra cost",
                },
              ].map((o) => (
                <label
                  key={String(o.own)}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${
                    ownSetting === o.own ? "border-plum bg-white shadow-sm" : "border-line bg-white/60 hover:border-plum/40"
                  }`}
                >
                  <input type="radio" name="setting" className="mt-0.5 shrink-0 self-start" checked={ownSetting === o.own} onChange={() => chooseOwnSetting(o.own)} />
                  <span>
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3 font-bold text-ink">
                      {o.title}
                      <span className="text-xs font-bold text-gold">{o.extra}</span>
                    </span>
                    <span className="mt-1 block leading-relaxed text-muted">{o.detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {ownSetting && (
            <div>
              <label htmlFor="c-custom-setting" className="label">
                Describe your setting
              </label>
              <textarea
                id="c-custom-setting"
                className="field min-h-24"
                maxLength={400}
                value={c.custom_setting ?? ""}
                onChange={(e) => set("custom_setting", e.target.value)}
                placeholder="Mum's 60th at the Raglan surf club, with a sausage sizzle, a meat raffle and the club's ancient trophy cabinet."
              />
              <p className="mt-1 text-xs text-muted">
                Where it happens and what the occasion is. We keep the plot, clues and solution, and rewrite the places, people and props to fit.
              </p>
            </div>
          )}
          <p className="text-muted">Change anything you like. The story&apos;s clues and solution stay exactly the same.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {customisable.map((f) => (
              <div key={f.key}>
                <label htmlFor={`c-${f.key}`} className="label">
                  {labelFor(f)}
                </label>
                {f.key === "victim_pronoun" ? (
                  <select id={`c-${f.key}`} className="field" value={c.victim_pronoun} onChange={(e) => set("victim_pronoun", e.target.value as Customisation["victim_pronoun"])}>
                    <option value="he">he</option>
                    <option value="she">she</option>
                    <option value="they">they</option>
                  </select>
                ) : (
                  <input id={`c-${f.key}`} className="field" value={String(c[f.key] ?? "")} maxLength={140} onChange={(e) => set(f.key, e.target.value as never)} />
                )}
                {helpFor(f) && <p className="mt-1 text-xs text-muted">{helpFor(f)}</p>}
              </div>
            ))}
            <div>
              <label htmlFor="c-pet" className="label">Family pet to include (optional)</label>
              <input id="c-pet" className="field" value={c.pet} maxLength={80} onChange={(e) => set("pet", e.target.value)} placeholder="Biscuit the labrador" />
            </div>
            <div>
              <label htmlFor="c-dinner" className="label">What&apos;s for dinner (optional)</label>
              <input id="c-dinner" className="field" value={c.dinner_menu} maxLength={120} onChange={(e) => set("dinner_menu", e.target.value)} placeholder="Roast lamb, then pavlova" />
            </div>
            <div>
              <label htmlFor="c-tone" className="label">Tone</label>
              <select id="c-tone" className="field" value={c.tone} onChange={(e) => set("tone", e.target.value as Customisation["tone"])}>
                <option value="cosy">Cosy and silly</option>
                <option value="classic">Classic whodunnit</option>
                <option value="spooky">Spooky (still not gory)</option>
              </select>
            </div>
            <div>
              <label htmlFor="c-killer" className="label">Who is the killer?</label>
              <select id="c-killer" className="field" value={c.killer_guest_id} onChange={(e) => set("killer_guest_id", e.target.value)}>
                <option value="random">Surprise me (picked at random)</option>
                {guests
                  .filter((g) => g.age_band !== "teen")
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name || `Guest ${guests.indexOf(g) + 1}`}
                    </option>
                  ))}
              </select>
              <p className="mt-1 text-xs text-muted">Only you will know. The killer finds out from their booklet.</p>
            </div>
          </div>
          <div>
            <label htmlFor="c-extra" className="label">Anything else about your family we could weave in? (optional)</label>
            <textarea id="c-extra"
              className="field min-h-24"
              maxLength={500}
              value={c.extra_family_details}
              onChange={(e) => set("extra_family_details", e.target.value)}
              placeholder="We always play cards after dinner. Grandad's famous saying is 'righto'. The bach has a tui that wakes everyone at 5am."
            />
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={c.host_plays_detective} onChange={(e) => set("host_plays_detective", e.target.checked)} />
              The host plays the detective
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={c.allow_couple_romance} onChange={(e) => set("allow_couple_romance", e.target.checked)} />
              It&apos;s fine to give real couples a pretend romance with someone else
            </label>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-party-date" className="label">Party date</label>
            <input id="c-party-date" type="date" min={today || undefined} className="field" value={c.party_date} onChange={(e) => set("party_date", e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-party-time" className="label">Start time</label>
            <input id="c-party-time" className="field" value={c.party_time} maxLength={20} onChange={(e) => set("party_time", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="c-address" className="label">Address for the invitations (optional)</label>
            <input id="c-address" className="field" value={c.party_address} maxLength={140} onChange={(e) => set("party_address", e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-host" className="label">Host&apos;s name for the invitations</label>
            <input id="c-host" className="field" value={c.host_name} maxLength={40} onChange={(e) => set("host_name", e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-email" className="label">Your email (we send the kit here)</label>
            <input id="c-email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="c-invite" className="label">A note on the invitations (optional)</label>
            <input id="c-invite" className="field" value={c.invite_message} maxLength={200} onChange={(e) => set("invite_message", e.target.value)} placeholder="BYO torch. And an alibi." />
          </div>
        </section>
      )}

      {step === 3 && (
        <section>
          <fieldset className="mb-6">
            <legend className="label">
              Which kits would you like?
              {PRICING.onSale && (
                <span className="ml-2 rounded-full bg-crimson px-2.5 py-0.5 text-xs font-bold tracking-wide text-paper uppercase">
                  {PRICING.saleName}
                </span>
              )}
            </legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer gap-3 rounded-lg border bg-white p-4 transition ${!bundle ? "border-pounamu ring-2 ring-pounamu/30" : "border-line"}`}
              >
                <input type="radio" name="kit-choice" className="mt-1" checked={!bundle} onChange={() => setBundle(false)} />
                <span>
                  <span className="block font-bold text-ink">Just {storyTitle}</span>
                  <span className="mt-1 block text-lg font-bold text-pounamu">
                    {PRICING.singleLabel}
                    {PRICING.onSale && (
                      <span className="ml-2 text-sm font-normal text-muted line-through">{PRICING.regularSingleLabel}</span>
                    )}
                  </span>
                  <span className="mt-1 block text-sm text-muted">One personalised kit for your {guests.length} guests.</span>
                </span>
              </label>
              <label
                className={`flex cursor-pointer gap-3 rounded-lg border bg-white p-4 transition ${bundle ? "border-pounamu ring-2 ring-pounamu/30" : "border-line"}`}
              >
                <input type="radio" name="kit-choice" className="mt-1" checked={bundle} onChange={() => setBundle(true)} />
                <span>
                  <span className="block font-bold text-ink">
                    All {PRICING.storyCount} murder mysteries <span className="text-crimson">· Best value</span>
                  </span>
                  <span className="mt-1 block text-lg font-bold text-pounamu">
                    {PRICING.bundleLabel}
                    <span className="ml-2 text-sm font-normal text-muted">
                      save {PRICING.bundleSavingLabel} vs {PRICING.separateTotalLabel} separately
                    </span>
                  </span>
                  <span className="mt-1 block text-sm text-muted">
                    This kit plus {otherStoryTitles.join(", ")}, all starring the same guests. Enough game nights to last the summer.
                  </span>
                </span>
              </label>
            </div>
          </fieldset>
          <div className="rounded-lg border border-line bg-white p-6">
            <p className="font-display text-2xl text-plum">
              {guests.length} guests · {price}
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              <li>
                <strong>Setting:</strong> {c.venue_name}, {c.area_name}
              </li>
              {ownSetting && (
                <li>
                  <strong>Your own setting:</strong> {c.custom_setting}
                </li>
              )}
              <li>
                <strong>Victim:</strong> {c.victim_name}
              </li>
              <li>
                <strong>Party:</strong> {niceDate(c.party_date)}, {c.party_time}
              </li>
              <li>
                <strong>Killer:</strong> {c.killer_guest_id === "random" ? "Picked at random" : guests.find((g) => g.id === c.killer_guest_id)?.name}
              </li>
              <li>
                <strong>Guests:</strong> {guests.map((g) => g.name).join(", ")}
              </li>
              {bundle && (
                <li>
                  <strong>Also included:</strong> {otherStoryTitles.join(", ")} (each in its own setting, with the same guests and party details)
                </li>
              )}
              <li>
                <strong>Kit sent to:</strong> {email}
              </li>
            </ul>
            <p className="mt-4 text-sm text-muted">
              {bundle ? "Your printable PDF kits" : "Your printable PDF kit"} will be ready to download a few minutes after you pay. Every kit is fully customisable: change any character name, bio or party detail right on your kit page and rebuild your PDFs anytime.
            </p>
            <label className="mt-4 flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
              <span>
                I agree to the{" "}
                <a href="/terms" target="_blank" className="underline">
                  terms of sale
                </a>{" "}
                and{" "}
                <a href="/privacy" target="_blank" className="underline">
                  privacy policy
                </a>
                , and I have my guests&apos; OK to use their photos and details in the game.
              </span>
            </label>
          </div>
        </section>
      )}

      {error && <p className="mt-6 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <div className="mt-8 flex justify-between">
        {step > 0 ? (
          <button type="button" className="btn-ghost" onClick={() => {
              setError("");
              setStep(step - 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}>
            Back
          </button>
        ) : (
          <span />
        )}
        {step < STEPS.length - 1 ? (
          <button type="button" className="btn" onClick={next}>
            Next
          </button>
        ) : (
          <button type="button" className="btn" onClick={submit} disabled={busy}>
            {busy ? "Sending you to payment..." : `Pay ${price}`}
          </button>
        )}
      </div>
    </div>
  );
}
