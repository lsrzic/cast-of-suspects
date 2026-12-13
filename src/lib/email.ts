import { Resend } from "resend";
import { promises as fs } from "fs";
import path from "path";
import { createHmac, timingSafeEqual } from "crypto";
import type { Order } from "./types";
import { getEngine, applyCustomisation } from "./engines";

const FROM = process.env.EMAIL_FROM ?? "Cast of Suspects <kits@example.com>";
const SITE = process.env.SITE_URL ?? "http://localhost:3000";
const SECRET = process.env.DOWNLOAD_SECRET ?? "dev-secret-change-me";

export function downloadToken(orderId: string) {
  return createHmac("sha256", SECRET).update(orderId).digest("hex").slice(0, 32);
}
export function checkToken(orderId: string, token: string | null) {
  if (!token) return false;
  const a = Buffer.from(downloadToken(orderId));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function kitUrl(orderId: string) {
  return `${SITE}/kit/${orderId}?t=${downloadToken(orderId)}`;
}

async function send(to: string, subject: string, html: string) {
  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({ from: FROM, to, subject, html });
    if (error) throw new Error(`Email failed: ${error.message}`);
    return;
  }
  // Development: write emails to .data/outbox instead of sending.
  const dir = path.join(process.env.LOCAL_DATA_DIR ?? path.join(process.cwd(), ".data"), "outbox");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `${Date.now()}-${subject.replace(/\W+/g, "-").slice(0, 40)}.html`), `<p>To: ${to}</p>${html}`);
}

const wrap = (body: string) => `
<div style="font-family: Georgia, serif; max-width: 560px; margin: auto; color: #1f1a24">
  <h1 style="color:#4a1d3f; font-size: 26px">Cast of Suspects</h1>
  ${body}
  <p style="color:#6b6370; font-size: 13px; margin-top: 32px">Questions? Just reply to this email.</p>
</div>`;

function titleOf(o: Order) {
  const e = getEngine(o.story_id);
  return e ? applyCustomisation(e.title_template, o.customisation) : "Your murder mystery";
}

export async function sendKitEmail(o: Order) {
  await send(
    o.email,
    `Your murder mystery is ready: ${titleOf(o)}`,
    wrap(`
      <p>Kia ora${o.customisation.host_name ? ` ${o.customisation.host_name}` : ""},</p>
      <p>Your personalised kit for <strong>${titleOf(o)}</strong> is ready, with a character for each of your ${o.guests.length} guests.</p>
      <p><a href="${kitUrl(o.id)}" style="background:#4a1d3f;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none">Download your kit</a></p>
      <p><strong>Start here:</strong> open the host guide first. It tells you what to send guests and when. Don't peek at the solution at the back!</p>
      <p>Your download link stays active until 30 days after your party, when we delete your guests' photos and details.</p>`),
  );
}

export async function sendReminderEmail(o: Order) {
  await send(
    o.email,
    `Your murder mystery is tomorrow!`,
    wrap(`
      <p>Just a reminder that <strong>${titleOf(o)}</strong> is tomorrow. Quick checklist:</p>
      <ul><li>Evidence printed and in envelopes, one per round</li><li>Vote cards in envelopes A and B</li><li>Newspapers, name tags and accusation slips printed</li><li>Guests have their booklets</li></ul>
      <p><a href="${kitUrl(o.id)}">Your kit is here</a> if you need to print anything again.</p>`),
  );
}

export async function sendReviewRequestEmail(o: Order) {
  await send(
    o.email,
    `So... whodunnit?`,
    wrap(`
      <p>We hope ${titleOf(o)} was a night to remember. Did anyone guess the killer?</p>
      <p>If you have two minutes, a review would help us hugely, and just reply to this email to tell us what you'd change.</p>
      ${process.env.REVIEW_URL ? `<p><a href="${process.env.REVIEW_URL}">Leave a review</a></p>` : ""}`),
  );
}

export async function sendAdminAlert(o: Order, problem: string) {
  const to = process.env.ADMIN_EMAIL;
  if (!to) return;
  await send(
    to,
    `Order needs attention: ${o.id}`,
    wrap(`<p>Order <code>${o.id}</code> for ${o.email} needs a person to look at it.</p><p>Problem: ${problem}</p><p><a href="${SITE}/admin?key=${process.env.ADMIN_KEY ?? ""}">Open admin</a></p>`),
  );
}
