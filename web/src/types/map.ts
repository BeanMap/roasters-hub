/** The minimum a map marker, its popup and the list card need. */
export type MapPlace = {
  id: string;
  type: "roaster" | "cafe";
  name: string;
  slug: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  image: string | null;
  /** Certification keys (roasters) or amenity keys (cafés). */
  tags: string[];
  rating: number | null;
};

export type MapBounds = { north: number; south: number; east: number; west: number };
