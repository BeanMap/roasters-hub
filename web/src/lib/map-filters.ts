import type { MapBounds, MapPlace } from "@/types/map";

export function filterByTag<T extends Pick<MapPlace, "tags">>(places: T[], tag: string | null): T[] {
  return tag === null ? places : places.filter((p) => p.tags.includes(tag));
}

export function filterByBounds<T extends Pick<MapPlace, "lat" | "lng">>(places: T[], b: MapBounds | null): T[] {
  if (!b) return places;
  return places.filter((p) => p.lat <= b.north && p.lat >= b.south && p.lng <= b.east && p.lng >= b.west);
}
