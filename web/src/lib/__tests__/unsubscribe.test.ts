import { beforeEach, expect, it, vi } from "vitest";
import { buildUnsubscribeUrl, isValidUnsubscribe } from "@/lib/unsubscribe";

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", "test-secret");
});

it("accepts only the link signed for that address", () => {
  const params = new URL(buildUnsubscribeUrl("https://example.test", "a+b@example.test")).searchParams;
  expect(params.get("email")).toBe("a+b@example.test");
  expect(isValidUnsubscribe(params.get("email"), params.get("token"))).toBe(true);
  expect(isValidUnsubscribe("other@example.test", params.get("token"))).toBe(false);
  expect(isValidUnsubscribe("a+b@example.test", "x")).toBe(false);
  vi.stubEnv("CRON_SECRET", "");
  expect(isValidUnsubscribe(params.get("email"), params.get("token"))).toBe(false);
});
