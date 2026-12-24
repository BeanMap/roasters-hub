import { ALL_DAYS, EMPTY_OPENING_HOURS, type Day, type OpeningHours } from "@/types/opening-hours";

/** What a profile shows: one row per day, or free text we cannot split into days. */
export type OpeningHoursView =
  | { kind: "days"; days: { day: Day; hours: string | null }[] }
  | { kind: "text"; lines: string[] };

const DAY_NAMES: Record<string, Day> = {
  monday: "mon", tuesday: "tue", wednesday: "wed", thursday: "thu", friday: "fri", saturday: "sat", sunday: "sun",
};

const isTime = (v: unknown): v is string => typeof v === "string" && /^\d{1,2}:\d{2}$/.test(v);

/**
 * Opening hours are stored in two shapes: the form's object
 * ({ mon: { open, close } | null, … }) and imported text
 * ("Monday:\t08:00-17:00\nTuesday:\tClosed…"). Returns null when nothing is known.
 */
export function parseOpeningHours(raw: unknown): OpeningHoursView | null {
  if (typeof raw === "string") {
    const lines = raw.split(/\n|;/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return null;
    const byDay = new Map<Day, string | null>();
    for (const line of lines) {
      const match = /^([a-z]+)\s*:?\s+(.+)$/i.exec(line);
      const day = match && DAY_NAMES[match[1].toLowerCase()];
      if (!match || !day) return { kind: "text", lines };
      const hours = match[2].trim();
      byDay.set(day, /^closed$/i.test(hours) ? null : hours.replace(/\s*[-–]\s*/g, "–"));
    }
    return {
      kind: "days",
      days: ALL_DAYS.filter((d) => byDay.has(d)).map((day) => ({ day, hours: byDay.get(day) ?? null })),
    };
  }

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const days = ALL_DAYS.map((day) => {
    const value = (raw as Record<string, unknown>)[day] as { open?: unknown; close?: unknown } | null | undefined;
    return { day, hours: isTime(value?.open) && isTime(value?.close) ? `${value.open}–${value.close}` : null };
  });
  // An untouched form saves seven empty days: that means "not given", not "always closed".
  return days.some((d) => d.hours) ? { kind: "days", days } : null;
}

/** Stored hours in the shape the picker edits. `lossy` = saving would drop part of what is stored. */
export function toEditableHours(raw: unknown): { hours: OpeningHours; lossy: boolean } {
  const view = parseOpeningHours(raw);
  const hours: OpeningHours = { ...EMPTY_OPENING_HOURS };
  if (!view) return { hours, lossy: false };
  if (view.kind === "text") return { hours, lossy: true };
  let lossy = false;
  for (const { day, hours: text } of view.days) {
    const match = text ? /^(\d{1,2}:\d{2})–(\d{1,2}:\d{2})$/.exec(text) : null;
    if (match) hours[day] = { open: match[1].padStart(5, "0"), close: match[2].padStart(5, "0") };
    else if (text) lossy = true;
  }
  return { hours, lossy };
}

/** Parse hours posted by a form. Only the known shape is stored, never arbitrary JSON. */
export function parsePostedHours(json: string | undefined): OpeningHours | undefined {
  if (!json) return undefined;
  try {
    const value: unknown = JSON.parse(json);
    if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
    return toEditableHours(value).hours;
  } catch {
    return undefined;
  }
}

const SCHEMA_DAYS: Record<Day, string> = { mon: "Mo", tue: "Tu", wed: "We", thu: "Th", fri: "Fr", sat: "Sa", sun: "Su" };

/** schema.org `openingHours` values, e.g. "Mo 08:00-17:00". */
export function toSchemaOpeningHours(raw: unknown): string[] {
  const view = parseOpeningHours(raw);
  if (view?.kind !== "days") return [];
  return view.days.flatMap(({ day, hours }) =>
    hours && /^\d{1,2}:\d{2}–\d{1,2}:\d{2}$/.test(hours) ? [`${SCHEMA_DAYS[day]} ${hours.replace("–", "-")}`] : [],
  );
}
