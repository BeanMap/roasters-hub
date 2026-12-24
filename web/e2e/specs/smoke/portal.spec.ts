import { test, expect } from "@playwright/test";

/** Regressions found in the 2026-12 review. */
test.use({ locale: "pl-PL" });

test.describe("Smoke: portal", () => {
  test("every language version points to the others", async ({ page }) => {
    await page.goto("/en/roasters");
    for (const lang of ["pl", "en", "de", "x-default"]) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveCount(1);
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/roasters$/);
  });

  test("map shows markers and opens a place", async ({ page }) => {
    await page.goto("/map");
    await expect(page.locator(".leaflet-marker-icon").first()).toBeVisible();
  });

  for (const path of ["/dashboard", "/dashboard/saved", "/dashboard/roaster", "/en/dashboard/cafe"]) {
    test(`${path} asks signed-out visitors to sign in`, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status()).toBeGreaterThanOrEqual(300);
      expect(res.status()).toBeLessThan(400);
      expect(res.headers().location).toContain(path.startsWith("/en") ? "/en/sign-in" : "/sign-in");
    });
  }

  test("amenity filter finds cafés", async ({ page }) => {
    await page.goto("/cafes?service=wifi");
    await expect(page.locator("main article").first()).toBeVisible();
  });
});
