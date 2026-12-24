import { describe, expect, it } from "vitest";
import { UpdateRoasterSchema, normalizeInstagram } from "@/types/actions";

describe("profile input", () => {
  it("accepts a website without the protocol, but not a script URL", () => {
    expect(UpdateRoasterSchema.parse({ website: "example.test/shop" }).website).toBe("https://example.test/shop");
    expect(UpdateRoasterSchema.safeParse({ website: "javascript:alert(1)" }).success).toBe(false);
  });

  it("reduces Instagram links and handles to the user name", () => {
    for (const v of ["@beans", "beans", "https://www.instagram.com/beans/?hl=pl", "instagram.com/beans"]) {
      expect(normalizeInstagram(v)).toBe("beans");
    }
  });
});
