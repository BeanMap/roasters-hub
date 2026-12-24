export type ClusterPoint = { id: string; lat: number; lng: number };
export type Cluster<T> = { key: string; items: T[]; lat: number; lng: number };

/** Above this zoom every place gets its own marker. */
export const CLUSTER_MAX_ZOOM = 13;
const CELL_PX = 56;

/** Group places that would overlap on screen, using a pixel grid at the given zoom. */
export function clusterPoints<T extends ClusterPoint>(points: T[], zoom: number): Cluster<T>[] {
  if (zoom > CLUSTER_MAX_ZOOM) {
    return points.map((p) => ({ key: p.id, items: [p], lat: p.lat, lng: p.lng }));
  }
  const world = 256 * 2 ** zoom;
  const cells = new Map<string, T[]>();
  for (const p of points) {
    // Web Mercator, the same projection the map uses.
    const sin = Math.sin((p.lat * Math.PI) / 180);
    const x = ((p.lng + 180) / 360) * world;
    const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * world;
    const key = `${Math.floor(x / CELL_PX)}:${Math.floor(y / CELL_PX)}`;
    const cell = cells.get(key);
    if (cell) cell.push(p);
    else cells.set(key, [p]);
  }
  return [...cells.entries()].map(([key, items]) => ({
    key: items.length === 1 ? items[0].id : `c${zoom}:${key}`,
    items,
    lat: items.reduce((s, p) => s + p.lat, 0) / items.length,
    lng: items.reduce((s, p) => s + p.lng, 0) / items.length,
  }));
}
