import { describe, expect, it } from "vitest";
import { CAFE_SERVICES } from "@/constants/cafe-services";
import { amenityKey, amenityQueryValues, normalizeAmenities } from "@/lib/amenities";

describe("amenities", () => {
  it("treats imported labels and form keys as the same amenity", () => {
    expect(amenityKey("Free Wi-Fi")).toBe("wifi");
    expect(amenityKey(" wifi ")).toBe("wifi");
    expect(amenityKey("Live jazz")).toBeNull();
  });

  it("normalises without duplicates and keeps unknown values", () => {
    expect(normalizeAmenities(["Free Wi-Fi", "wifi", "Live jazz", ""])).toEqual(["wifi", "Live jazz"]);
  });

  it("every spelling used in queries maps back to its key", () => {
    for (const { value } of CAFE_SERVICES) {
      for (const spelling of amenityQueryValues([value])) expect(amenityKey(spelling)).toBe(value);
    }
  });
});
