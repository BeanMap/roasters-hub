import { CAFE_SERVICES, type CafeServiceValue } from "@/constants/cafe-services";

/**
 * Cafés imported from external sources store amenities as display strings
 * ("Free Wi-Fi"), the forms store keys ("wifi"). Everything that filters or
 * shows amenities goes through these helpers so both spellings mean the same.
 */
const ALIASES: Partial<Record<CafeServiceValue, string[]>> = {
  wifi: ["Free Wi-Fi", "Wi-Fi", "WiFi"],
  workspace: ["Laptop Friendly", "Workspace"],
  outdoor_seating: ["Outdoor Seating", "Outdoor seating"],
  dog_friendly: ["Dog Friendly", "Dog friendly"],
  kids_friendly: ["Kids Friendly", "Kids friendly"],
  wheelchair: ["Wheelchair access", "Wheelchair Access"],
  credit_cards: ["Accept Credit Cards", "Accepts Credit Cards"],
  vegan: ["Vegan Options", "Vegan options"],
  vegetarian: ["Vegetarian", "Vegetarian Options"],
  organic: ["Organic Options", "Organic options"],
  food: ["Food menu", "Food"],
  specialty_only: ["Specialty only"],
  alternative_brew: ["Alt brew methods"],
  takeaway: ["Takeaway"],
  in_store: ["Dine in"],
  events: ["Events"],
  cuppings: ["Cuppings"],
};

const TO_KEY = new Map<string, CafeServiceValue>();
for (const { value } of CAFE_SERVICES) {
  TO_KEY.set(value, value);
  for (const alias of ALIASES[value] ?? []) TO_KEY.set(alias.toLowerCase(), value);
}

/** Known key for a stored amenity, or null when it is free text we have no translation for. */
export function amenityKey(stored: string): CafeServiceValue | null {
  return TO_KEY.get(stored.trim().toLowerCase()) ?? null;
}

/** Stored amenities as unique keys; unknown values are kept as they are. */
export function normalizeAmenities(stored: string[]): string[] {
  return [...new Set(stored.map((s) => amenityKey(s) ?? s.trim()).filter(Boolean))];
}

/** Every stored spelling of the given keys — for Prisma `hasSome`. */
export function amenityQueryValues(keys: string[]): string[] {
  return keys.flatMap((k) => [k, ...(ALIASES[k as CafeServiceValue] ?? [])]);
}

const SERVING_KEYS: Record<string, string> = {
  espresso: "espresso",
  "filter coffee": "filter",
  "cold brew/drip": "coldbrew",
  "decaf coffee": "decaf",
  "nitro coffee": "nitro",
  "plant-based milk": "plantmilk",
  breakfast: "breakfast",
  lunch: "lunch",
};

/** Message key (filters.serving.*) for a stored "serving" value, or null. */
export function servingKey(stored: string): string | null {
  return SERVING_KEYS[stored.trim().toLowerCase()] ?? null;
}
