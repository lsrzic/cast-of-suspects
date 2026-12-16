import { Resend } from "resend";
import { promises as fs } from "fs";
import path from "path";
import { createHmac, timingSafeEqual } from "crypto";
import type { Order } from "./types";
import { getEngine, applyCustomisation } from "./engines";
import { siteUrl } from "./site";

const FROM = process.env.EMAIL_FROM ?? "Whodunnit? <kits@whodunnit.nz>";
const SECRET = process.env.DOWNLOAD_SECRET ?? "dev-secret-change-me";

function escapeHtml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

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
  return `${siteUrl()}/kit/${orderId}?t=${downloadToken(orderId)}`;
}

/** True when real email sending is set up (otherwise emails go to a local outbox). */
export function emailEnabled() {
  return Boolean(process.env.RESEND_API_KEY);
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
  await fs.writeFile(path.join(dir, `${Date.now()}-${subject.replace(/\W+/g, "-").slice(0, 40)}.html`), `<p>To: ${escapeHtml(to)}</p>${html}`);
}

const wrap = (body: string) => `
<div style="font-family: Georgia, serif; max-width: 560px; margin: auto; color: #18211d">
  <h1 style="color:#16382d; font-size: 26px; margin-bottom: 2px">WHODUNNIT?</h1>
  <p style="color:#9a6b17; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; margin-top: 0">The Great Kiwi Murder Mystery</p>
  ${body}
  <p style="color:#58635e; font-size: 13px; margin-top: 32px">Questions? Just reply to this email. Made in Aotearoa New Zealand.</p>
</div>`;

function titleOf(o: Order) {
  const e = getEngine(o.story_id);
  return e ? applyCustomisation(e.title_template, o.customisation) : "Your murder mystery";
}

export async function sendKitEmail(o: Order) {
  const title = titleOf(o);
  const safeTitle = escapeHtml(title);
  const safeHost = o.customisation.host_name ? ` ${escapeHtml(o.customisation.host_name)}` : "";
  await send(
    o.email,
    `Your murder mystery is ready: ${title}`,
    wrap(`
      <p>Kia ora${safeHost},</p>
      <p>Your personalised kit for <strong>${safeTitle}</strong> is ready, with a character for each of your ${o.guests.length} guests.</p>
      <p><a href="${kitUrl(o.id)}" style="background:#16382d;color:#faf6ee;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block">Download your kit</a></p>
      <p><strong>Start here:</strong> open the host guide first. It tells you what to send guests and when. Don't peek at the solution at the back!</p>
      <p>Your download link stays active until 30 days after your party, when we delete your guests' photos and details.</p>`),
  );
}

export async function sendReminderEmail(o: Order) {
  const safeTitle = escapeHtml(titleOf(o));
  await send(
    o.email,
    `Your murder mystery is tomorrow!`,
    wrap(`
      <p>Just a reminder that <strong>${safeTitle}</strong> is tomorrow. Quick checklist:</p>
      <ul><li>Evidence printed and in envelopes, one per round</li><li>Vote cards in envelopes A and B</li><li>Newspapers, name tags and accusation slips printed</li><li>Guests have their booklets</li></ul>
      <p><a href="${kitUrl(o.id)}">Your kit is here</a> if you need to print anything again.</p>`),
  );
}

export async function sendReviewRequestEmail(o: Order) {
  const safeTitle = escapeHtml(titleOf(o));
  await send(
    o.email,
    `So... whodunnit?`,
    wrap(`
      <p>We hope ${safeTitle} was a night to remember. Did anyone guess the killer?</p>
      <p>If you have two minutes, a review would help us hugely, and just reply to this email to tell us what you'd change.</p>
      ${process.env.REVIEW_URL ? `<p><a href="${escapeHtml(process.env.REVIEW_URL)}">Leave a review</a></p>` : ""}`),
  );
}

/** Admin link with no key. The key stays in the admin's own bookmark, not in email. */
export function adminPageUrl() {
  return `${siteUrl()}/admin`;
}

export function renderAdminAlert(o: Order, problem: string) {
  return wrap(
    `<p>Order <code>${escapeHtml(o.id)}</code> for ${escapeHtml(o.email)} needs a person to look at it.</p><p>Problem: ${escapeHtml(problem)}</p><p><a href="${adminPageUrl()}">Open admin</a></p>`,
  );
}

export async function sendAdminAlert(o: Order, problem: string) {
  const to = process.env.ADMIN_EMAIL;
  if (!to) return;
  await send(
    to,
    `Order needs attention: ${o.id}`,
    renderAdminAlert(o, problem),
  );
}
