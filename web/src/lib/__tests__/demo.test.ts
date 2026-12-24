import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { legalSections, type LegalPageId } from "@/lib/legal-content";

const touched = vi.hoisted(() => ({ db: vi.fn() }));
vi.mock("@/lib/db", () => ({
  db: new Proxy({}, { get: () => new Proxy({}, { get: () => touched.db }) }),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: "user_1", sessionClaims: {} }),
  currentUser: async () => ({ fullName: "Test User", publicMetadata: {}, emailAddresses: [] }),
}));

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", undefined);
  touched.db.mockReset();
});
afterEach(() => vi.unstubAllEnvs());

describe("demo mode", () => {
  it("is on unless explicitly turned off", async () => {
    expect((await import("@/lib/demo")).DEMO_MODE).toBe(true);
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "off");
    expect((await import("@/lib/demo")).DEMO_MODE).toBe(false);
  });

  it("rejects every visitor write without touching the database", async () => {
    const form = new FormData();
    const { createCafe, updateCafe } = await import("@/actions/cafe.actions");
    const { createRoasterRegistration, updateRoasterProfile } = await import("@/actions/roaster.actions");
    const { submitReview, submitCafeReview, updateReview } = await import("@/actions/review.actions");
    const { subscribeNewsletter } = await import("@/actions/newsletter.actions");
    const { trackEvent } = await import("@/actions/event.actions");
    const { trackCafeEvent } = await import("@/actions/cafe-event.actions");
    const { toggleMarketingConsent } = await import("@/actions/consent.actions");
    const { saveCafe } = await import("@/actions/saved-cafe.actions");
    const { saveRoaster } = await import("@/actions/saved-roaster.actions");
    const { uploadImage } = await import("@/actions/image.actions");
    vi.spyOn(console, "error").mockImplementation(() => {});

    const results = await Promise.all([
      createCafe(form), updateCafe("c", form), createRoasterRegistration(form), updateRoasterProfile("r", form),
      submitReview(form), submitCafeReview(form), updateReview("x", { rating: 1 }), subscribeNewsletter(form),
      trackEvent("r", "PAGE_VIEW"), trackCafeEvent("c", "PAGE_VIEW"), toggleMarketingConsent(true),
      saveCafe("c"), saveRoaster("r"), uploadImage("https://x.test/a.jpg", "CAFE", "c", false),
    ]);
    for (const result of results) expect(result).toMatchObject({ success: false, error: expect.stringContaining("demo") });
    expect(touched.db).not.toHaveBeenCalled();
  });

  it("shows only reviews written by signed-in users", async () => {
    expect((await import("@/lib/demo")).PUBLIC_REVIEWS).toEqual({ status: "APPROVED", userId: { not: null } });
  });

  it("loads Clerk only where people sign in", async () => {
    const { needsAuth } = await import("@/lib/demo");
    for (const p of ["/admin", "/en/admin/cafes", "/dashboard", "/de/sign-in", "/api/uploadthing"]) expect(needsAuth(p)).toBe(true);
    for (const p of ["/", "/en", "/map", "/roasters/admin", "/cafes/dashboard-cafe", "/administration"]) expect(needsAuth(p)).toBe(false);
  });

  it("labels photos and hides those of another directory", async () => {
    const { publicPhoto, isIllustrative } = await import("@/lib/photos");
    expect(publicPhoto("https://europeancoffeetrip.com/a.jpg")).toBeNull();
    expect(publicPhoto("https://images.unsplash.com/a")).toBe("https://images.unsplash.com/a");
    expect(isIllustrative("https://utfs.io/f/a.jpg")).toBe(true);
    expect(isIllustrative(null)).toBe(false);
  });
});

describe("legal pages", () => {
  const pages: LegalPageId[] = ["privacy", "terms", "cookies", "impressum"];
  const operator = { name: null, address: null, email: null };

  it("have the same sections in every language", () => {
    for (const page of pages) {
      const shape = (l: string) => legalSections(page, l, operator).map((s) => s.body.map((b) => (Array.isArray(b) ? b.length : 0)));
      expect(shape("en")).toEqual(shape("pl"));
      expect(shape("de")).toEqual(shape("pl"));
    }
  });

  it("show the operator once configured", () => {
    const text = JSON.stringify(legalSections("impressum", "pl", { name: "Jan Test", address: "Testowa 1", email: "a@b.test" }));
    expect(text).toContain("Jan Test");
    expect(text).toContain("a@b.test");
    expect(text).not.toContain("zostanie podane");
  });
});

describe("messages", () => {
  const keys = (o: object, prefix = ""): string[] =>
    Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
  const load = (l: string) => JSON.parse(readFileSync(`messages/${l}.json`, "utf8"));

  it("have the same keys in every language", () => {
    expect(keys(load("en")).sort()).toEqual(keys(load("pl")).sort());
    expect(keys(load("de")).sort()).toEqual(keys(load("pl")).sort());
  });
});
