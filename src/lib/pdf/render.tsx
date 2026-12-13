import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import JSZip from "jszip";
import { registerFonts } from "./theme";
import { Booklets, EvidencePack, HostGuide, Invitations, Newspaper, type KitView } from "./documents";

export interface RenderedFile {
  name: string;
  label: string;
  contentType: string;
  data: Buffer;
}

const slug = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

export async function renderKit(v: KitView): Promise<RenderedFile[]> {
  registerFonts();
  const pdf = (el: React.ReactElement) => renderToBuffer(el as Parameters<typeof renderToBuffer>[0]);

  const [host, booklets, invites, evidence, paper] = await Promise.all([
    pdf(<HostGuide v={v} />),
    pdf(<Booklets v={v} />),
    pdf(<Invitations v={v} />),
    pdf(<EvidencePack v={v} />),
    pdf(<Newspaper v={v} />),
  ]);

  // One folder per guest with their own invitation and booklet, to forward.
  const zip = new JSZip();
  for (const ch of v.characters) {
    const g = v.guests.find((x) => x.id === ch.guest_id)!;
    const folder = zip.folder(slug(g.name) || g.id)!;
    folder.file(`invitation-${slug(g.name)}.pdf`, await pdf(<Invitations v={v} only={g.id} />));
    folder.file(`booklet-${slug(g.name)}.pdf`, await pdf(<Booklets v={v} only={g.id} />));
  }
  const guestZip = await zip.generateAsync({ type: "nodebuffer" });

  const base = slug(v.title);
  return [
    { name: `${base}-host-guide.pdf`, label: "Host guide (keep it secret!)", contentType: "application/pdf", data: host },
    { name: `${base}-invitations.pdf`, label: "Invitations, all guests", contentType: "application/pdf", data: invites },
    { name: `${base}-character-booklets.pdf`, label: "Character booklets, all guests", contentType: "application/pdf", data: booklets },
    { name: `${base}-evidence-pack.pdf`, label: "Evidence, vote cards, accusation slips and name tags", contentType: "application/pdf", data: evidence },
    { name: `${base}-newspaper.pdf`, label: "Newspaper front page", contentType: "application/pdf", data: paper },
    { name: `${base}-guest-files.zip`, label: "Each guest's own invitation and booklet, to forward", contentType: "application/zip", data: guestZip },
  ];
}
