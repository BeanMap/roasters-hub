import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed unsubscribe links. The digest endpoint already requires CRON_SECRET,
 * so every email that is sent can be signed with it.
 */
function sign(email: string): string {
  const secret = process.env.CRON_SECRET;
  if (!secret) throw new Error("CRON_SECRET is not configured");
  return createHmac("sha256", secret).update(`unsubscribe:${email}`).digest("hex");
}

export function buildUnsubscribeUrl(baseUrl: string, email: string): string {
  const params = new URLSearchParams({ email, token: sign(email) });
  return `${baseUrl}/api/newsletter/unsubscribe?${params}`;
}

export function isValidUnsubscribe(email: string | null, token: string | null): email is string {
  if (!email || !token || !process.env.CRON_SECRET) return false;
  const expected = Buffer.from(sign(email));
  const actual = Buffer.from(token);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
