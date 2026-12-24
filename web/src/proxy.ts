import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { hasLocale } from "next-intl";
import createIntlMiddleware from "next-intl/middleware";
import { type NextFetchEvent, NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { localePath } from "./lib/seo";
import { DEMO_MODE, needsAuth } from "./lib/demo";
import { BETA_COOKIE_NAME, isValidBetaCookie } from "./lib/beta-auth";

const intlMiddleware = createIntlMiddleware(routing);

const isProtectedRoute = createRouteMatcher([
  "/admin(.*)",
  "/dashboard(.*)",
  "/(en|pl|de)/admin(.*)",
  "/(en|pl|de)/dashboard(.*)",
]);

const isLocaleFreeRoute = createRouteMatcher(["/api(.*)"]);

/**
 * BETA PASSWORD PROTECTION
 * ========================
 * Set BETA_PASSWORD env var to enable site-wide password gate.
 * Remove or leave empty to disable.
 * Cookie "beta_auth" (HMAC-signed, see lib/beta-auth.ts) lasts 24h.
 *
 * How to remove:
 * 1. Delete BETA_PASSWORD from env
 * 2. Delete this block + lib/beta-auth.ts + api/beta-auth/route.ts
 * 3. Delete app/[locale]/password/page.tsx
 */
const BETA_PASSWORD = process.env.BETA_PASSWORD;

function isBetaExcluded(pathname: string) {
  return (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    /\/(en|pl|de)\/password/.test(pathname) ||
    pathname === "/password" ||
    pathname.includes(".") || // static files
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/robots") ||
    pathname.startsWith("/sitemap")
  );
}

/** Locale from the URL, then the visitor's saved choice, then the browser, then the site default. */
function preferredLocale(req: NextRequest): string {
  const candidates = [
    req.nextUrl.pathname.split("/")[1],
    req.cookies.get("NEXT_LOCALE")?.value,
    ...(req.headers.get("accept-language") ?? "").split(",").map((l) => l.trim().slice(0, 2).toLowerCase()),
  ];
  return candidates.find((l) => hasLocale(routing.locales, l)) ?? routing.defaultLocale;
}

/** Returns a redirect to the password gate, or null when the request may proceed. */
async function checkBetaPassword(req: NextRequest): Promise<NextResponse | null> {
  if (!BETA_PASSWORD) return null;
  if (isBetaExcluded(req.nextUrl.pathname)) return null;

  const authCookie = req.cookies.get(BETA_COOKIE_NAME)?.value;
  if (await isValidBetaCookie(authCookie, BETA_PASSWORD)) return null;

  // Redirect to password gate
  const safeLocale = preferredLocale(req);
  const redirectTo = encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(
    new URL(`${localePath(safeLocale, "/password")}?redirect=${redirectTo}`, req.url)
  );
}

function handlePage(req: NextRequest) {
  const isStaticFile = /\.[a-zA-Z0-9]+$/.test(req.nextUrl.pathname);
  if (!isLocaleFreeRoute(req) && !isStaticFile) {
    return intlMiddleware(req);
  }
  return NextResponse.next();
}

const withClerk = clerkMiddleware(async (auth, req) => {
  // Beta gate first
  const betaResponse = await checkBetaPassword(req);
  if (betaResponse) return betaResponse;

  if (isProtectedRoute(req)) {
    // Sign in in the language of the page that was asked for, then come back to it.
    const first = req.nextUrl.pathname.split("/")[1];
    const locale = hasLocale(routing.locales, first) ? first : routing.defaultLocale;
    const signIn = new URL(localePath(locale, "/sign-in"), req.url);
    signIn.searchParams.set("redirect_url", req.url);
    await auth.protect({ unauthenticatedUrl: signIn.toString() });
  }
  return handlePage(req);
});

export default async function proxy(req: NextRequest, event: NextFetchEvent) {
  // Demo: public pages never touch Clerk (its dev handshake sets cookies on every visitor).
  if (DEMO_MODE && !needsAuth(req.nextUrl.pathname)) {
    return (await checkBetaPassword(req)) ?? handlePage(req);
  }
  return withClerk(req, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4|webm|mov|ogg|mp3|wav)).*)",
    "/(api|trpc)(.*)",
  ],
};
