/**
 * Demo mode: a read-only, non-commercial version of the portal.
 *
 * On by default, so a missing variable can never open accounts and forms by
 * accident. Turn it off with NEXT_PUBLIC_DEMO_MODE=off (and redeploy) once the
 * operator details, privacy policy and data sources have been sorted out.
 *
 * While on: no new accounts, submissions, reviews, uploads, newsletter or
 * visit statistics; search engines are asked not to index the site; public
 * pages do not load Clerk. Admins can still sign in at /sign-in and edit.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "off";

export const DEMO_ERROR = "Wersja demo: zapisywanie jest wyłączone. / Demo version: saving is turned off.";

/** Early return for server actions that write visitor data. */
export function demoBlocked() {
  return { success: false as const, error: DEMO_ERROR };
}

/**
 * Reviews that may be shown publicly: approved AND written by a signed-in user.
 * Rows without a userId come from prisma/seed_reviews.ts — invented opinions
 * about real businesses, which must never be displayed.
 */
export const PUBLIC_REVIEWS = { status: "APPROVED" as const, userId: { not: null } };

/** Paths that need Clerk while the demo is on (with or without a locale prefix). */
export function needsAuth(pathname: string): boolean {
  return /^(\/(en|pl|de))?\/(admin|dashboard|sign-in|sign-up)(\/|$)/.test(pathname) || /^\/(api|trpc)(\/|$)/.test(pathname);
}
