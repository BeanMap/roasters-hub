"use client";

import dynamic from "next/dynamic";
import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { AddressAutocomplete } from "@/components/shared/AddressAutocomplete";
import { OpeningHoursPicker } from "@/components/shared/OpeningHoursPicker";
import { toEditableHours } from "@/lib/opening-hours";
import type { OpeningHours } from "@/types/opening-hours";

const MiniMap = dynamic(() => import("@/components/shared/MiniMap").then((m) => m.MiniMap), { ssr: false });

/** Address with map preview; choosing a suggestion fills in the coordinates. */
export function LocationFields({ place }: { place: { address: string; city: string; country: string; lat: number | null; lng: number | null } }) {
  const t = useTranslations("dashboard");
  const id = useId();
  const [address, setAddress] = useState(place.address);
  const [lat, setLat] = useState(place.lat?.toString() ?? "");
  const [lng, setLng] = useState(place.lng?.toString() ?? "");
  const hasPoint = lat !== "" && lng !== "" && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{t("address")}</label>
        <AddressAutocomplete
          id={id}
          value={address}
          onChange={setAddress}
          onCoordsChange={(la, ln) => {
            setLat(String(la));
            setLng(String(ln));
          }}
          city={place.city}
          country={place.country}
        />
        <input type="hidden" name="address" value={address} />
      </div>
      {hasPoint && <MiniMap lat={Number(lat)} lng={Number(lng)} />}
      <div className="grid grid-cols-2 gap-4">
        {([["lat", lat, setLat], ["lng", lng, setLng]] as const).map(([name, value, set]) => (
          <label key={name} className="block">
            <span className="mb-1.5 block text-sm font-medium">{t(name)}</span>
            <input
              name={name}
              inputMode="decimal"
              value={value}
              onChange={(e) => set(e.target.value)}
              placeholder={t("autoFilled")}
              className="input-field"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

/** Sends `openingHours` only after a change, so hours the form cannot show are never overwritten. */
export function HoursField({ stored }: { stored: unknown }) {
  const t = useTranslations("dashboard");
  const [initial] = useState(() => toEditableHours(stored));
  const [hours, setHours] = useState<OpeningHours>(initial.hours);
  const [changed, setChanged] = useState(false);

  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{t("openingHours")}</legend>
      {initial.lossy && <p className="mb-3 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">{t("hoursLossy")}</p>}
      <OpeningHoursPicker
        value={hours}
        onChange={(next) => {
          setHours(next);
          setChanged(true);
        }}
      />
      {changed && <input type="hidden" name="openingHours" value={JSON.stringify(hours)} />}
    </fieldset>
  );
}
