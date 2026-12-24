import { describe, it, expect } from "vitest";
import { filterByBounds, filterByTag } from "../map-filters";

describe("filterByTag", () => {
  const places = [{ id: "1", tags: ["wifi", "vegan"] }, { id: "2", tags: ["vegan"] }, { id: "3", tags: [] }];

  it("returns everything when no filter is active", () => {
    expect(filterByTag(places, null)).toHaveLength(3);
  });

  it("keeps only places with the tag", () => {
    expect(filterByTag(places, "wifi").map((p) => p.id)).toEqual(["1"]);
    expect(filterByTag(places, "food")).toEqual([]);
  });
});

describe("filterByBounds", () => {
  const places = [{ id: "berlin", lat: 52.52, lng: 13.4 }, { id: "rome", lat: 41.9, lng: 12.5 }];

  it("returns everything before the map reports its bounds", () => {
    expect(filterByBounds(places, null)).toHaveLength(2);
  });

  it("keeps only places inside the visible area", () => {
    const visible = filterByBounds(places, { north: 55, south: 50, east: 20, west: 5 });
    expect(visible.map((p) => p.id)).toEqual(["berlin"]);
  });
});
