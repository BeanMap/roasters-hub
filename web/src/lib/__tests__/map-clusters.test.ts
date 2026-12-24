import { describe, expect, it } from "vitest";
import { CLUSTER_MAX_ZOOM, clusterPoints } from "@/lib/map-clusters";

const warsawA = { id: "a", lat: 52.2297, lng: 21.0122 };
const warsawB = { id: "b", lat: 52.23, lng: 21.0125 };
const lisbon = { id: "c", lat: 38.7223, lng: -9.1393 };

describe("clusterPoints", () => {
  it("groups neighbours and never loses a place", () => {
    const clusters = clusterPoints([warsawA, warsawB, lisbon], 4);
    expect(clusters.map((c) => c.items.length).sort()).toEqual([1, 2]);
  });

  it("shows every place on its own when zoomed in", () => {
    expect(clusterPoints([warsawA, warsawB], CLUSTER_MAX_ZOOM + 1)).toHaveLength(2);
  });
});
