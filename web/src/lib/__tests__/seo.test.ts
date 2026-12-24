import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ revalidatePath, revalidateTag: vi.fn() }));

import { serializeJsonLd } from "@/components/shared/JsonLd";
import { revalidateLocalized } from "@/lib/revalidate-localized";
import { buildLanguages, localePath } from "@/lib/seo";

beforeEach(() => {
  revalidatePath.mockClear();
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://example.test/");
});

describe("localised URLs", () => {
  it("prefixes every language but the default", () => {
    expect(localePath("pl", "/cafes")).toBe("/cafes");
    expect(localePath("pl", "/")).toBe("/");
    expect(localePath("en", "/cafes")).toBe("/en/cafes");
    expect(localePath("de", "/")).toBe("/de");
  });

  it("lists all versions for hreflang", () => {
    expect(buildLanguages("/map")).toEqual({
      pl: "https://example.test/map",
      en: "https://example.test/en/map",
      de: "https://example.test/de/map",
      "x-default": "https://example.test/map",
    });
  });

  it("revalidates the internal path of every language, including the default one", () => {
    revalidateLocalized("/map");
    expect(revalidatePath.mock.calls.map(([p]) => p).sort()).toEqual(["/de/map", "/en/map", "/pl/map"]);
  });
});

it("JSON-LD cannot close its script tag", () => {
  const out = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
  expect(out).not.toContain("<");
  expect(JSON.parse(out).name).toContain("</script>");
});
