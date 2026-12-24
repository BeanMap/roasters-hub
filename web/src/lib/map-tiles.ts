/**
 * Map background. The previous provider (CARTO) now stamps "API KEY REQUIRED"
 * on every tile, so we use OpenStreetMap's own tiles, which need no key.
 * For heavy traffic set NEXT_PUBLIC_MAP_TILE_URL to a paid provider.
 */
export const MAP_TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

export const MAP_ATTRIBUTION =
  process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

export const MAP_MAX_ZOOM = 19;
