"use client";

import { useSyncExternalStore } from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { cn } from "@/lib/utils";
import { MAP_ATTRIBUTION, MAP_TILE_URL } from "@/lib/map-tiles";

const ICON = new L.DivIcon({
  className: "mini-map-marker",
  html: `<div style="
    background: var(--color-primary);
    width: 28px;
    height: 28px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    border: 3px solid white;
    box-shadow: 0 2px 8px rgba(31,22,17,0.4);
  "></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 34],
});

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

interface MiniMapProps {
  lat: number;
  lng: number;
  className?: string;
}

export function MiniMap({ lat, lng, className }: MiniMapProps) {
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const box = cn("h-[200px] w-full overflow-hidden rounded-lg", className);

  if (!mounted) return <div className={cn(box, "animate-pulse bg-surface-container")} />;

  return (
    <div className={cn(box, "relative z-0 border border-outline-variant")}>
      <MapContainer
        // Leaflet only reads the center once; remount when the address changes.
        key={`${lat},${lng}`}
        center={[lat, lng]}
        zoom={15}
        className="h-full w-full"
        dragging={false}
        zoomControl={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        touchZoom={false}
        keyboard={false}
      >
        <TileLayer url={MAP_TILE_URL} attribution={MAP_ATTRIBUTION} className="map-tiles" />
        <Marker position={[lat, lng]} icon={ICON} interactive={false} />
      </MapContainer>
    </div>
  );
}
