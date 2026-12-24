import { describe, expect, it } from "vitest";
import { parseOpeningHours, parsePostedHours, toEditableHours, toSchemaOpeningHours } from "@/lib/opening-hours";
import { EMPTY_OPENING_HOURS } from "@/types/opening-hours";

const imported = "Monday:\t08:00-17:00\nSunday:\tClosed";

describe("opening hours", () => {
  it("reads imported text", () => {
    expect(parseOpeningHours(imported)).toEqual({
      kind: "days",
      days: [{ day: "mon", hours: "08:00–17:00" }, { day: "sun", hours: null }],
    });
  });

  it("falls back to plain text, and to null when nothing is known", () => {
    expect(parseOpeningHours("Ask at the bar")).toEqual({ kind: "text", lines: ["Ask at the bar"] });
    expect(parseOpeningHours(EMPTY_OPENING_HOURS)).toBeNull();
    expect(parseOpeningHours(null)).toBeNull();
  });

  it("flags hours the form cannot show", () => {
    expect(toEditableHours(imported)).toMatchObject({ lossy: false, hours: { mon: { open: "08:00", close: "17:00" }, sun: null } });
    expect(toEditableHours("Monday: 08:00-12:00, 14:00-18:00").lossy).toBe(true);
    expect(toEditableHours("Ask at the bar").lossy).toBe(true);
  });

  it("stores only the known shape from a form", () => {
    expect(parsePostedHours(JSON.stringify({ mon: { open: "8:00", close: "17:00", x: 1 }, evil: true }))).toEqual({
      ...EMPTY_OPENING_HOURS,
      mon: { open: "08:00", close: "17:00" },
    });
    expect(parsePostedHours("{broken")).toBeUndefined();
    expect(parsePostedHours("")).toBeUndefined();
  });

  it("builds schema.org values", () => {
    expect(toSchemaOpeningHours(imported)).toEqual(["Mo 08:00-17:00"]);
  });
});
