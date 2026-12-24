"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { PhotoLabel } from "@/components/shared/PhotoLabel";
import { Link } from "@/i18n/navigation";
import { CERTIFICATION_LABELS, type Certification } from "@/types/certifications";
import { CLUSTER_MAX_ZOOM, clusterPoints } from "@/lib/map-clusters";
import { MAP_ATTRIBUTION, MAP_MAX_ZOOM, MAP_TILE_URL } from "@/lib/map-tiles";
import type { MapBounds, MapPlace } from "@/types/map";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER: [number, number] = [51.5, 14];
const DEFAULT_ZOOM = 5;

// Leaflet icons are HTML strings, so the glyphs are inlined here.
const GLYPHS = {
  roaster:
    '<g transform="rotate(35 12 12)"><ellipse cx="12" cy="12" rx="7" ry="10" fill="currentColor"/><path d="M12 3c-3 4 3 7 0 9s3 5 0 9" stroke="var(--color-primary)" stroke-width="1.8" fill="none"/></g>',
  cafe: '<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z" fill="currentColor"/><path d="M17 9.5h1.5a2.5 2.5 0 0 1 0 5H17" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8.5 5V3M12.5 5V3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};

const placeIcon = (type: MapPlace["type"]) =>
  new L.DivIcon({
    className: "",
    html: `<span class="map-marker map-marker--${type}"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">${GLYPHS[type]}</svg></span>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  });
const ICONS = { roaster: placeIcon("roaster"), cafe: placeIcon("cafe") };

const clusterIcon = (count: number) => {
  const size = count < 10 ? 38 : count < 50 ? 46 : 54;
  return new L.DivIcon({
    className: "",
    html: `<span class="map-marker map-marker--cluster">${count}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

function BoundsReporter({ onChange }: { onChange: (bounds: MapBounds) => void }) {
  const report = useCallback(
    (map: L.Map) => {
      const b = map.getBounds();
      onChange({ north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() });
    },
    [onChange],
  );
  const map = useMapEvents({ moveend: () => report(map), resize: () => report(map) });
  useEffect(() => report(map), [map, report]);
  return null;
}

function PlacePopup({ place }: { place: MapPlace }) {
  const t = useTranslations("map");
  const tf = useTranslations("filters");
  const isRoaster = place.type === "roaster";
  const tagLabel = (tag: string) => {
    if (isRoaster) return CERTIFICATION_LABELS[tag as Certification] ?? tag;
    return tf.has(`amenity.${tag}` as "amenity.wifi") ? tf(`amenity.${tag}` as "amenity.wifi") : tag;
  };
  return (
    <div className="w-[230px]">
      {place.image && (
        <div className="relative mb-2.5">
          <Image src={place.image} alt="" width={260} height={112} className="h-28 w-full rounded-lg object-cover" sizes="260px" />
          <PhotoLabel url={place.image} className="absolute bottom-2 right-2" />
        </div>
      )}
      <p className="!m-0 text-base font-semibold leading-tight">{place.name}</p>
      <p className="!mt-1 !mb-2 text-on-surface-variant">
        {place.city}, {place.country}
        {place.rating !== null && <span className="ml-2 font-semibold text-primary">★ {place.rating.toFixed(1)}</span>}
      </p>
      {place.tags.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {place.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full border border-outline-variant px-2 py-0.5 text-[11px] text-on-surface-variant">
              {tagLabel(tag)}
            </span>
          ))}
        </div>
      )}
      <Link href={`/${isRoaster ? "roasters" : "cafes"}/${place.slug}`} className="font-semibold !text-primary hover:underline">
        {t(isRoaster ? "viewProfile" : "viewCafe")} →
      </Link>
    </div>
  );
}

function Places({ places, focus }: { places: MapPlace[]; focus?: { lat: number; lng: number } }) {
  const t = useTranslations("map");
  const [zoom, setZoom] = useState<number | null>(null);
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const clusters = useMemo(() => clusterPoints(places, zoom ?? map.getZoom()), [places, zoom, map]);
  const opened = useRef(false);

  // Deep link from a profile: open the popup of that place once its marker exists.
  const focusRef = useCallback(
    (marker: L.Marker | null) => {
      if (!marker || opened.current) return;
      opened.current = true;
      setTimeout(() => marker.openPopup(), 300);
    },
    [],
  );
  const isFocus = (p: MapPlace) =>
    !!focus && Math.abs(p.lat - focus.lat) < 1e-4 && Math.abs(p.lng - focus.lng) < 1e-4;

  return clusters.map(({ key, items, lat, lng }) => {
    if (items.length > 1) {
      return (
        <Marker
          key={key}
          position={[lat, lng]}
          icon={clusterIcon(items.length)}
          title={t("cluster", { count: items.length })}
          alt={t("cluster", { count: items.length })}
          eventHandlers={{
            click: () =>
              map.fitBounds(L.latLngBounds(items.map((p) => [p.lat, p.lng])), {
                padding: [60, 60],
                maxZoom: CLUSTER_MAX_ZOOM + 2,
              }),
          }}
        />
      );
    }
    const place = items[0];
    return (
      <Marker
        key={key}
        ref={isFocus(place) ? focusRef : undefined}
        position={[place.lat, place.lng]}
        icon={ICONS[place.type]}
        title={place.name}
        alt={place.name}
      >
        <Popup>
          <PlacePopup place={place} />
        </Popup>
      </Marker>
    );
  });
}

/** Zoom and "near me" buttons. Location is asked for only on click, never on page load. */
function Controls() {
  const t = useTranslations("map");
  const map = useMap();
  const [status, setStatus] = useState<"idle" | "locating" | "error">("idle");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (box.current) L.DomEvent.disableClickPropagation(box.current);
  }, []);

  const locate = () => {
    if (!navigator.geolocation) return setStatus("error");
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setStatus("idle");
        map.flyTo([coords.latitude, coords.longitude], 12, { duration: 1 });
      },
      () => setStatus("error"),
      { timeout: 10_000, maximumAge: 300_000 },
    );
  };

  const button =
    "flex h-11 w-11 items-center justify-center bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors";
  return (
    <div ref={box} className="absolute right-3 top-20 lg:top-4 z-[500] flex flex-col items-end gap-2">
      <div className="flex flex-col divide-y divide-outline-variant overflow-hidden rounded-xl shadow-md">
        <button type="button" className={`${button} text-xl`} aria-label={t("zoomIn")} title={t("zoomIn")} onClick={() => map.zoomIn()}>+</button>
        <button type="button" className={`${button} text-xl`} aria-label={t("zoomOut")} title={t("zoomOut")} onClick={() => map.zoomOut()}>−</button>
      </div>
      <button
        type="button"
        className={`${button} rounded-xl shadow-md ${status === "locating" ? "animate-pulse" : ""}`}
        aria-label={t("locateMe")}
        title={t("locateMe")}
        onClick={locate}
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="6" />
          <path strokeLinecap="round" d="M12 2v4M12 18v4M2 12h4M18 12h4" />
        </svg>
      </button>
      {status === "error" && (
        <p role="status" className="max-w-[230px] rounded-xl bg-on-surface px-3 py-2 text-sm text-surface shadow-md">{t("locateError")}</p>
      )}
    </div>
  );
}

export function PlacesMap({
  places,
  focus,
  onBoundsChange,
}: {
  places: MapPlace[];
  /** Center on one place and open its popup (e.g. /map?lat=..&lng=..&zoom=15). */
  focus?: { lat: number; lng: number; zoom: number };
  onBoundsChange: (bounds: MapBounds) => void;
}) {
  return (
    <MapContainer
      center={focus ? [focus.lat, focus.lng] : DEFAULT_CENTER}
      zoom={focus?.zoom ?? DEFAULT_ZOOM}
      minZoom={3}
      maxZoom={MAP_MAX_ZOOM}
      className="h-full w-full"
      zoomControl={false}
    >
      <TileLayer url={MAP_TILE_URL} attribution={MAP_ATTRIBUTION} maxZoom={MAP_MAX_ZOOM} className="map-tiles" />
      <BoundsReporter onChange={onBoundsChange} />
      <Places places={places} focus={focus} />
      <Controls />
    </MapContainer>
  );
}
