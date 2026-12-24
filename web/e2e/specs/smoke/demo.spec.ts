import { test, expect } from "@playwright/test";

/** The demo must not collect data, show invented reviews or claim that businesses were verified. */
test.use({ locale: "pl-PL" });

test.describe("Smoke: demo version", () => {
  test("public pages set no account cookies and are not indexed", async ({ page, context }) => {
    const res = await page.goto("/");
    expect(res?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByText("Wersja demonstracyjna:")).toBeVisible();
    await expect(page.locator('input[type="email"]')).toHaveCount(0);
    await expect(page.locator('a[href*="/register"], a[href*="/suggest"]')).toHaveCount(0);
    expect((await context.cookies()).filter((c) => /clerk|client_uat|session/i.test(c.name))).toEqual([]);
  });

  for (const path of ["/register", "/register/cafe", "/sign-up", "/en/register"]) {
    test(`${path} is closed`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Wyłączone w wersji demo|Turned off in the demo/);
      await expect(page.locator("main input, main form")).toHaveCount(0);
    });
  }

  // Both have invented reviews in prisma/seed_reviews.ts.
  for (const path of ["/roasters/hard-beans-opole", "/roasters/onyx-coffee-lab"]) {
    test(`${path} shows no reviews and no "verified" claim`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByText("Wpis demonstracyjny")).toBeVisible();
      const html = await page.content();
      expect(html).not.toContain("AggregateRating");
      expect(html).not.toContain('"@type":"Review"');
      await expect(page.locator("main")).not.toContainText(/zweryfikowan|recenzj|★/i);
    });
  }

  test("legal pages make no business claims", async ({ page }) => {
    for (const path of ["/privacy", "/terms", "/cookies", "/impressum", "/en/privacy", "/de/impressum"]) {
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page.locator("article")).not.toContainText(/do uzupełnienia|to be completed|NIP|REGON|hello@/);
    }
  });

  test("sitemap lists no places", async ({ request }) => {
    expect(await (await request.get("/sitemap.xml")).text()).not.toContain("<loc>");
  });
});
