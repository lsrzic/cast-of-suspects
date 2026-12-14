"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { KitFile } from "@/lib/types";

export interface EditableCharacter {
  guest_id: string;
  guest_name: string;
  role_label: string;
  character_name: string;
  tagline: string;
  intro: string;
  relationship_to_victim: string;
  costume_tip: string;
  in_joke_moment: string;
  invitation_teaser: string;
}

export interface EditableShared {
  title_line: string;
  opening_scene: string;
  newspaper: {
    masthead: string;
    headline: string;
    lead_story: string;
    weather: string;
    gossip_items: string[];
  };
}

export interface EditableParty {
  dress_code: string;
  party_date: string;
  party_time: string;
  party_address: string;
  host_name: string;
  invite_message: string;
}

export default function KitPersonaliser({
  orderId,
  token,
  initialFiles,
  initialCharacters,
  initialShared,
  initialParty,
}: {
  orderId: string;
  token: string;
  initialFiles: KitFile[];
  initialCharacters: EditableCharacter[];
  initialShared: EditableShared;
  initialParty: EditableParty;
}) {
  const router = useRouter();
  const [files, setFiles] = useState<KitFile[]>(initialFiles);
  const [version, setVersion] = useState(0);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"characters" | "story">("characters");
  const [characters, setCharacters] = useState<EditableCharacter[]>(initialCharacters);
  const [shared, setShared] = useState<EditableShared>(initialShared);
  const [party, setParty] = useState<EditableParty>(initialParty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const updateChar = (guestId: string, patch: Partial<EditableCharacter>) => {
    setCharacters((list) => list.map((c) => (c.guest_id === guestId ? { ...c, ...patch } : c)));
    setSavedMsg("");
  };

  const save = async () => {
    setError("");
    setSavedMsg("");
    if (characters.some((c) => !c.guest_name.trim() || !c.character_name.trim() || !c.intro.trim())) {
      setError("Every guest needs a real name, a character name, and a character description.");
      return;
    }
    const lowerNames = characters.map((c) => c.character_name.trim().toLowerCase());
    if (new Set(lowerNames).size !== lowerNames.length) {
      setError("Each character needs a unique character name so clues stay clear.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/kit/${orderId}/personalise?t=${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          party,
          shared: {
            title_line: shared.title_line,
            opening_scene: shared.opening_scene,
            newspaper: {
              ...shared.newspaper,
              gossip_items: shared.newspaper.gossip_items.map((g) => g.trim()).filter(Boolean),
            },
          },
          characters: characters.map((c) => ({
            guest_id: c.guest_id,
            guest_name: c.guest_name,
            character_name: c.character_name,
            tagline: c.tagline,
            intro: c.intro,
            relationship_to_victim: c.relationship_to_victim,
            costume_tip: c.costume_tip,
            in_joke_moment: c.in_joke_moment,
            invitation_teaser: c.invitation_teaser,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't rebuild your PDFs.");
      if (Array.isArray(data.kit_files)) setFiles(data.kit_files);
      setVersion((v) => v + 1);
      setSavedMsg("Saved! All PDFs and guest files have been rebuilt with your edits.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ul className="mt-8 divide-y divide-line rounded-xl border border-line bg-white shadow-sm">
        {files.map((f) => (
          <li key={f.key} className="flex items-center justify-between gap-4 p-4">
            <span className="font-bold text-ink">{f.label}</span>
            <a
              className="btn shrink-0 px-4 py-2 text-sm"
              href={`/api/download/${orderId}/${encodeURIComponent(f.name)}?t=${encodeURIComponent(token)}${version ? `&v=${version}` : ""}`}
            >
              Download
            </a>
          </li>
        ))}
      </ul>

      <section className="mt-10 rounded-xl border border-line bg-white/95 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-gold uppercase">Post-purchase customisation</p>
            <h2 className="mt-1 font-display text-2xl text-pounamu sm:text-3xl">Personalise names &amp; descriptions</h2>
            <p className="mt-1 text-sm text-muted">
              Want to tweak a character name, rewrite a description, or fix a party detail? Edit below and rebuild every PDF in seconds — spoiler-free and included at no extra cost.
            </p>
          </div>
          <button type="button" className={open ? "btn-ghost" : "btn"} onClick={() => setOpen((o) => !o)}>
            {open ? "Close editor" : "Edit my kit"}
          </button>
        </div>

        {open && (
          <div className="mt-6 border-t border-line pt-6">
            <div className="mb-6 flex gap-2 border-b border-line pb-3">
              <button
                type="button"
                onClick={() => setTab("characters")}
                className={`rounded-md px-4 py-2 text-sm font-bold transition ${
                  tab === "characters" ? "bg-pounamu text-paper" : "bg-paper text-ink hover:bg-paper-deep"
                }`}
              >
                Characters ({characters.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("story")}
                className={`rounded-md px-4 py-2 text-sm font-bold transition ${
                  tab === "story" ? "bg-pounamu text-paper" : "bg-paper text-ink hover:bg-paper-deep"
                }`}
              >
                Story, newspaper &amp; invitations
              </button>
            </div>

            {tab === "characters" && (
              <div className="space-y-6">
                <p className="text-sm text-muted">
                  Renaming a character automatically updates their name across all booklets, invitations, name tags, accusation slips, evidence cards, and read-aloud scenes — while keeping the mystery solvable.
                </p>
                {characters.map((ch, idx) => (
                  <div key={ch.guest_id} className="rounded-xl border border-line bg-paper/60 p-5">
                    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-line/80 pb-2.5">
                      <h3 className="font-display text-xl text-pounamu">{ch.character_name || `Character ${idx + 1}`}</h3>
                      <span className="font-serif text-xs font-bold tracking-[0.14em] text-crimson uppercase">
                        {ch.role_label}
                      </span>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor={`edit-${ch.guest_id}-guest`} className="label">
                          Guest&apos;s real name
                        </label>
                        <input
                          id={`edit-${ch.guest_id}-guest`}
                          className="field"
                          maxLength={40}
                          value={ch.guest_name}
                          onChange={(e) => updateChar(ch.guest_id, { guest_name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label htmlFor={`edit-${ch.guest_id}-char`} className="label">
                          Character name
                        </label>
                        <input
                          id={`edit-${ch.guest_id}-char`}
                          className="field"
                          maxLength={60}
                          value={ch.character_name}
                          onChange={(e) => updateChar(ch.guest_id, { character_name: e.target.value })}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor={`edit-${ch.guest_id}-tagline`} className="label">
                          Tagline
                        </label>
                        <input
                          id={`edit-${ch.guest_id}-tagline`}
                          className="field"
                          maxLength={200}
                          value={ch.tagline}
                          onChange={(e) => updateChar(ch.guest_id, { tagline: e.target.value })}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor={`edit-${ch.guest_id}-intro`} className="label">
                          Character description
                        </label>
                        <textarea
                          id={`edit-${ch.guest_id}-intro`}
                          className="field min-h-28"
                          maxLength={2200}
                          value={ch.intro}
                          onChange={(e) => updateChar(ch.guest_id, { intro: e.target.value })}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor={`edit-${ch.guest_id}-rel`} className="label">
                          Relationship to the victim
                        </label>
                        <input
                          id={`edit-${ch.guest_id}-rel`}
                          className="field"
                          maxLength={400}
                          value={ch.relationship_to_victim}
                          onChange={(e) => updateChar(ch.guest_id, { relationship_to_victim: e.target.value })}
                        />
                      </div>
                      <div>
                        <label htmlFor={`edit-${ch.guest_id}-costume`} className="label">
                          Costume tip
                        </label>
                        <input
                          id={`edit-${ch.guest_id}-costume`}
                          className="field"
                          maxLength={300}
                          value={ch.costume_tip}
                          onChange={(e) => updateChar(ch.guest_id, { costume_tip: e.target.value })}
                        />
                      </div>
                      <div>
                        <label htmlFor={`edit-${ch.guest_id}-joke`} className="label">
                          In-joke moment
                        </label>
                        <input
                          id={`edit-${ch.guest_id}-joke`}
                          className="field"
                          maxLength={300}
                          value={ch.in_joke_moment}
                          onChange={(e) => updateChar(ch.guest_id, { in_joke_moment: e.target.value })}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor={`edit-${ch.guest_id}-teaser`} className="label">
                          Invitation teaser
                        </label>
                        <textarea
                          id={`edit-${ch.guest_id}-teaser`}
                          className="field min-h-20"
                          maxLength={500}
                          value={ch.invitation_teaser}
                          onChange={(e) => updateChar(ch.guest_id, { invitation_teaser: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "story" && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="edit-title-line" className="label">
                      Story subtitle (Host guide)
                    </label>
                    <input
                      id="edit-title-line"
                      className="field"
                      maxLength={200}
                      value={shared.title_line}
                      onChange={(e) => {
                        setShared((s) => ({ ...s, title_line: e.target.value }));
                        setSavedMsg("");
                      }}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="edit-opening" className="label">
                      Opening read-aloud scene
                    </label>
                    <textarea
                      id="edit-opening"
                      className="field min-h-28"
                      maxLength={2500}
                      value={shared.opening_scene}
                      onChange={(e) => {
                        setShared((s) => ({ ...s, opening_scene: e.target.value }));
                        setSavedMsg("");
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-masthead" className="label">
                      Newspaper masthead
                    </label>
                    <input
                      id="edit-masthead"
                      className="field"
                      maxLength={120}
                      value={shared.newspaper.masthead}
                      onChange={(e) => {
                        setShared((s) => ({ ...s, newspaper: { ...s.newspaper, masthead: e.target.value } }));
                        setSavedMsg("");
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-weather" className="label">
                      Newspaper weather line
                    </label>
                    <input
                      id="edit-weather"
                      className="field"
                      maxLength={160}
                      value={shared.newspaper.weather}
                      onChange={(e) => {
                        setShared((s) => ({ ...s, newspaper: { ...s.newspaper, weather: e.target.value } }));
                        setSavedMsg("");
                      }}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="edit-headline" className="label">
                      Newspaper headline
                    </label>
                    <input
                      id="edit-headline"
                      className="field"
                      maxLength={200}
                      value={shared.newspaper.headline}
                      onChange={(e) => {
                        setShared((s) => ({ ...s, newspaper: { ...s.newspaper, headline: e.target.value } }));
                        setSavedMsg("");
                      }}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="edit-lead" className="label">
                      Newspaper lead story
                    </label>
                    <textarea
                      id="edit-lead"
                      className="field min-h-28"
                      maxLength={2500}
                      value={shared.newspaper.lead_story}
                      onChange={(e) => {
                        setShared((s) => ({ ...s, newspaper: { ...s.newspaper, lead_story: e.target.value } }));
                        setSavedMsg("");
                      }}
                    />
                  </div>
                </div>

                <div className="border-t border-line pt-5">
                  <p className="mb-3 text-sm font-bold text-pounamu">Invitation &amp; party details</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="edit-party-date" className="label">
                        Party date
                      </label>
                      <input
                        id="edit-party-date"
                        type="date"
                        className="field"
                        value={party.party_date}
                        onChange={(e) => {
                          setParty((p) => ({ ...p, party_date: e.target.value }));
                          setSavedMsg("");
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-party-time" className="label">
                        Start time
                      </label>
                      <input
                        id="edit-party-time"
                        className="field"
                        maxLength={20}
                        value={party.party_time}
                        onChange={(e) => {
                          setParty((p) => ({ ...p, party_time: e.target.value }));
                          setSavedMsg("");
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-host" className="label">
                        Host name
                      </label>
                      <input
                        id="edit-host"
                        className="field"
                        maxLength={40}
                        value={party.host_name}
                        onChange={(e) => {
                          setParty((p) => ({ ...p, host_name: e.target.value }));
                          setSavedMsg("");
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-dress" className="label">
                        Dress code
                      </label>
                      <input
                        id="edit-dress"
                        className="field"
                        maxLength={140}
                        value={party.dress_code}
                        onChange={(e) => {
                          setParty((p) => ({ ...p, dress_code: e.target.value }));
                          setSavedMsg("");
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="edit-address" className="label">
                        Party address
                      </label>
                      <input
                        id="edit-address"
                        className="field"
                        maxLength={140}
                        value={party.party_address}
                        onChange={(e) => {
                          setParty((p) => ({ ...p, party_address: e.target.value }));
                          setSavedMsg("");
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="edit-invite-note" className="label">
                        Invitation note
                      </label>
                      <input
                        id="edit-invite-note"
                        className="field"
                        maxLength={200}
                        value={party.invite_message}
                        onChange={(e) => {
                          setParty((p) => ({ ...p, invite_message: e.target.value }));
                          setSavedMsg("");
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {error && <p className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            {savedMsg && (
              <p role="status" className="mt-5 rounded-md border border-pounamu/30 bg-pounamu/10 p-3 text-sm font-bold text-pounamu">
                {savedMsg}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <span className="text-xs text-muted">Rebuilds all 6 PDFs &amp; guest ZIP files in a few seconds.</span>
              <button type="button" className="btn" onClick={save} disabled={busy}>
                {busy ? "Rebuilding your PDFs..." : "Save & rebuild PDFs"}
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
