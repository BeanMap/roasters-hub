import { Resend } from "resend";
import { db } from "@/lib/db";
import { buildUnsubscribeUrl } from "@/lib/unsubscribe";

// Created lazily: `new Resend()` throws without an API key, which used to break
// `next build` (page data collection) whenever RESEND_API_KEY was not set.
let resendClient: Resend | null = null;
function getResend(): Resend {
  resendClient ??= new Resend(process.env.RESEND_API_KEY);
  return resendClient;
}

const fromEmail =
  process.env.RESEND_FROM_EMAIL || "Bean Map <noreply@beanmap.cafe>";

const appUrl = () => process.env.NEXT_PUBLIC_APP_URL || "https://beanmap.pl";

/** Names, cities and reasons are user input: escape them before they go into HTML. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Subject lines are plain text, but must stay on one line. */
const oneLine = (value: string) => value.replace(/[\r\n]+/g, " ");

/**
 * Send email via Resend. Logs errors but never throws —
 * email failures should not block server actions.
 */
async function send(opts: {
  to: string;
  subject: string;
  html: string;
  headers?: Record<string, string>;
}): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[email] RESEND_API_KEY not set — skipping email");
    return false;
  }

  try {
    const { error } = await getResend().emails.send({
      from: fromEmail,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      headers: opts.headers,
    });

    if (error) {
      console.error("[email] Resend error:", error);
      return false;
    }

    return true;
  } catch (err) {
    console.error("[email] Failed to send:", err);
    return false;
  }
}

export type ListingKind = "roaster" | "cafe";
const KIND = {
  roaster: { label: "roaster", publicPath: "/roasters", dashboard: "/dashboard/roaster", register: "/register", admin: "/admin/pending" },
  cafe: { label: "café", publicPath: "/cafes", dashboard: "/dashboard/cafe", register: "/register/cafe", admin: "/admin/cafes" },
} as const;

// ── Admin notification: new registration ────────────────────────────────────

export async function sendNewRegistrationNotification(listing: {
  kind: ListingKind;
  name: string;
  city: string;
  country: string;
}) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.warn("[email] ADMIN_EMAIL not set — skipping admin notification");
    return;
  }
  const kind = KIND[listing.kind];

  await send({
    to: adminEmail,
    subject: oneLine(`New ${kind.label} registration: ${listing.name}`),
    html: `
      <h2>New ${kind.label.replace(/^./, (c) => c.toUpperCase())} Registration</h2>
      <p>A new ${kind.label} has been submitted for verification:</p>
      <ul>
        <li><strong>Name:</strong> ${escapeHtml(listing.name)}</li>
        <li><strong>City:</strong> ${escapeHtml(listing.city)}</li>
        <li><strong>Country:</strong> ${escapeHtml(listing.country)}</li>
      </ul>
      <p><a href="${appUrl()}${kind.admin}">Review in Admin Panel →</a></p>
    `,
  });
}

// ── Owner notification: verified ────────────────────────────────────────────

export async function sendListingVerifiedEmail(listing: {
  kind: ListingKind;
  email: string;
  name: string;
  slug: string;
}) {
  const kind = KIND[listing.kind];
  await send({
    to: listing.email,
    subject: oneLine(`${listing.name} is now live on Bean Map!`),
    html: `
      <h2>Welcome to Bean Map, ${escapeHtml(listing.name)}! ☕</h2>
      <p>Great news — your ${kind.label} profile has been verified and is now live on Bean Map.</p>
      <p><a href="${appUrl()}${kind.publicPath}/${listing.slug}">View your profile →</a></p>
      <p>You can manage your profile from your <a href="${appUrl()}${kind.dashboard}">dashboard</a>.</p>
      <p>If you have any questions, just reply to this email.</p>
      <p>— The Bean Map Team</p>
    `,
  });
}

// ── Owner notification: rejected ────────────────────────────────────────────

export async function sendListingRejectedEmail(listing: {
  kind: ListingKind;
  email: string;
  name: string;
  reason: string;
}) {
  const kind = KIND[listing.kind];
  await send({
    to: listing.email,
    subject: oneLine(`Update on your Bean Map registration — ${listing.name}`),
    html: `
      <h2>Registration Update</h2>
      <p>Hi ${escapeHtml(listing.name)},</p>
      <p>Unfortunately, we were unable to verify your ${kind.label} profile at this time.</p>
      <p><strong>Reason:</strong> ${escapeHtml(listing.reason)}</p>
      <p>You're welcome to <a href="${appUrl()}${kind.register}">register again</a> once the issue is resolved.</p>
      <p>If you have questions, just reply to this email.</p>
      <p>— The Bean Map Team</p>
    `,
  });
}

// ── Newsletter digest ───────────────────────────────────────────────────────

export async function sendNewsletterDigest(): Promise<{
  sent: number;
  failed: number;
}> {
  // Fetch roasters verified in the last 7 days
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const newRoasters = await db.roaster.findMany({
    where: {
      status: "VERIFIED",
      verifiedAt: { gte: oneWeekAgo },
    },
    select: { name: true, slug: true, city: true, country: true },
    orderBy: { verifiedAt: "desc" },
    take: 10,
  });

  const totalRoasters = await db.roaster.count({
    where: { status: "VERIFIED" },
  });

  // Build roaster list HTML
  const roasterListHtml =
    newRoasters.length > 0
      ? newRoasters
          .map(
            (r: { name: string; slug: string; city: string; country: string }) =>
              `<li><a href="${appUrl()}/roasters/${r.slug}">${escapeHtml(r.name)}</a> — ${escapeHtml(r.city)}, ${escapeHtml(r.country)}</li>`,
          )
          .join("\n")
      : "<li>No new roasters this week — check back soon!</li>";

  const subject =
    newRoasters.length > 0
      ? `${newRoasters.length} new roaster${newRoasters.length === 1 ? "" : "s"} on Bean Map this week`
      : "Your weekly Bean Map update";

  const htmlFor = (unsubscribeUrl: string) => `
    <h2>Weekly Bean Map Digest ☕</h2>
    ${
      newRoasters.length > 0
        ? `<p>This week <strong>${newRoasters.length}</strong> new roaster${newRoasters.length === 1 ? "" : "s"} joined Bean Map:</p>`
        : `<p>Here's your weekly update from Bean Map.</p>`
    }
    <ul>${roasterListHtml}</ul>
    <p>We now have <strong>${totalRoasters}</strong> verified roasters from around the world.</p>
    <p><a href="${appUrl()}/roasters">Browse all roasters →</a></p>
    <hr />
    <p style="color: #888; font-size: 12px;">
      You're receiving this because you subscribed to the Bean Map newsletter.
      <a href="${unsubscribeUrl}">Unsubscribe</a>
    </p>
  `;

  // Fetch all subscribers (no confirmedAt filter for now — double opt-in not yet implemented)
  const subscribers = await db.newsletterSubscriber.findMany({
    select: { email: true },
  });

  let sent = 0;
  let failed = 0;

  for (const sub of subscribers) {
    const unsubscribeUrl = buildUnsubscribeUrl(appUrl(), sub.email);
    const ok = await send({
      to: sub.email,
      subject,
      html: htmlFor(unsubscribeUrl),
      // One-click unsubscribe (RFC 8058) — required by Gmail/Yahoo for bulk mail.
      headers: {
        "List-Unsubscribe": `<${unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
    if (ok) sent++;
    else failed++;
  }

  console.log(
    `[newsletter-digest] Sent: ${sent}, Failed: ${failed}, Total subscribers: ${subscribers.length}`,
  );

  return { sent, failed };
}
