"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { CERTIFICATION_LABELS, type Certification } from "@/types/certifications";
import { ImageWithFallback } from "@/components/roasters/ImageWithFallback";
import { CoffeeBean } from "@/components/icons/CoffeeBean";
import { CoffeeCup } from "@/components/icons/CoffeeCup";
import { filterByBounds, filterByTag } from "@/lib/map-filters";
import type { MapBounds, MapPlace } from "@/types/map";

const PlacesMap = dynamic(() => import("@/components/map/PlacesMap").then((mod) => mod.PlacesMap), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-surface-container-low animate-pulse" />,
});

type PlaceType = MapPlace["type"];

const ENTITY_TYPE_KEY = "beanmap_entity_type";
const CAFE_FILTERS = ["wifi", "workspace", "vegan", "dog_friendly", "outdoor_seating"] as const;
const ROASTER_FILTERS = ["DIRECT_TRADE", "ORGANIC", "FAIR_TRADE", "SCA_MEMBER"] as const;

const noSubscribe = () => () => {};
const storedType = () => localStorage.getItem(ENTITY_TYPE_KEY);

function PlaceCard({ place }: { place: MapPlace }) {
  const isRoaster = place.type === "roaster";
  const Icon = isRoaster ? CoffeeBean : CoffeeCup;
  return (
    <Link
      href={`/${isRoaster ? "roasters" : "cafes"}/${place.slug}`}
      className="group flex gap-4 rounded-xl border border-transparent bg-surface-container-lowest p-3 transition-colors hover:border-outline-variant"
    >
      <div className="relative w-20 h-20 shrink-0 overflow-hidden rounded-lg bg-surface-container flex items-center justify-center text-outline">
        {place.image ? (
          <ImageWithFallback src={place.image} alt="" fill className="object-cover" sizes="80px" />
        ) : (
          <Icon className="w-7 h-7 opacity-50" />
        )}
      </div>
      <div className="min-w-0 flex-1 self-center">
        <h2 className="text-lg font-semibold leading-tight text-on-surface group-hover:text-primary transition-colors">
          {place.name}
        </h2>
        <p className="mt-1 text-sm text-on-surface-variant">{place.city}, {place.country}</p>
        {place.rating !== null && <p className="mt-1 text-sm font-semibold text-primary">★ {place.rating.toFixed(1)}</p>}
      </div>
    </Link>
  );
}

export function MapContent({ places }: { places: MapPlace[] }) {
  const t = useTranslations("map");
  const tf = useTranslations("filters");
  const searchParams = useSearchParams();
  const focus = useMemo(() => {
    const lat = parseFloat(searchParams.get("lat") ?? "");
    const lng = parseFloat(searchParams.get("lng") ?? "");
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return undefined;
    return { lat, lng, zoom: Number(searchParams.get("zoom")) || 15 };
  }, [searchParams]);

  const saved = useSyncExternalStore(noSubscribe, storedType, () => null);
  const [chosenList, setChosenList] = useState<PlaceType | null>(null);
  const list: PlaceType = chosenList ?? (saved === "roasters" ? "roaster" : "cafe");

  const [showList, setShowList] = useState(false);
  const [hidden, setHidden] = useState<PlaceType[]>([]);
  const [tag, setTag] = useState<string | null>(null);
  const [bounds, setBounds] = useState<MapBounds | null>(null);

  const chooseList = (type: PlaceType) => {
    setChosenList(type);
    setTag(null);
    setHidden((h) => h.filter((x) => x !== type));
    localStorage.setItem(ENTITY_TYPE_KEY, type === "roaster" ? "roasters" : "cafes");
  };
  const toggleLayer = (type: PlaceType) =>
    setHidden((h) => (h.includes(type) ? h.filter((x) => x !== type) : [...h, type]));

  // The active filter belongs to the list on screen; the other type stays unfiltered.
  const filtered = useMemo(() => {
    const byType = (type: PlaceType) =>
      filterByTag(places.filter((p) => p.type === type), type === list ? tag : null);
    return { roaster: byType("roaster"), cafe: byType("cafe") };
  }, [places, list, tag]);
  const inView = useMemo(
    () => ({ roaster: filterByBounds(filtered.roaster, bounds), cafe: filterByBounds(filtered.cafe, bounds) }),
    [filtered, bounds],
  );
  const onMap = useMemo(
    () => (["roaster", "cafe"] as const).flatMap((type) => (hidden.includes(type) ? [] : filtered[type])),
    [filtered, hidden],
  );

  const onBoundsChange = useCallback((b: MapBounds) => setBounds(b), []);
  const countLabel = (type: PlaceType) =>
    t(type === "roaster" ? "roastersCount" : "cafesCount", { count: inView[type].length });
  const activeColor = { roaster: "bg-primary text-on-primary", cafe: "bg-secondary text-on-secondary" };
  const filters: readonly string[] = list === "roaster" ? ROASTER_FILTERS : CAFE_FILTERS;
  const filterLabel = (v: string) =>
    list === "roaster" ? CERTIFICATION_LABELS[v as Certification] : tf(`amenity.${v}` as "amenity.wifi");

  return (
    <main className="flex-1 flex overflow-hidden relative">
      <section className="relative z-0 min-w-0 flex-1 h-full">
        <PlacesMap places={onMap} focus={focus} onBoundsChange={onBoundsChange} />

        {/* Layer toggles for phones; on desktop the list panel covers this. */}
        <div className="lg:hidden absolute top-4 left-4 z-[500] flex gap-2">
          {(["roaster", "cafe"] as const).map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={!hidden.includes(type)}
              onClick={() => toggleLayer(type)}
              className={`min-h-10 px-3.5 rounded-full text-sm font-semibold shadow transition-colors ${
                hidden.includes(type) ? "bg-surface text-on-surface-variant border border-outline/30" : activeColor[type]
              }`}
            >
              {countLabel(type)}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="lg:hidden absolute bottom-6 left-1/2 -translate-x-1/2 z-[500] flex items-center gap-2 bg-on-surface text-surface rounded-full px-5 py-3 shadow-lg text-sm font-semibold"
          onClick={() => setShowList(true)}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
          </svg>
          {t("showList")}
        </button>
      </section>

      {showList && (
        <div className="lg:hidden fixed inset-0 z-[1001] bg-black/40" onClick={() => setShowList(false)} />
      )}

      <aside
        className={`bg-surface-container flex flex-col border-l border-outline-variant/60 fixed inset-y-0 right-0 z-[1002] w-[85vw] max-w-sm transition-transform duration-300 lg:static lg:z-auto lg:w-[380px] xl:w-[420px] lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:visible ${
          showList ? "translate-x-0" : "translate-x-full invisible"
        }`}
      >
        <div className="p-4 border-b border-outline-variant/60 bg-surface-container-low space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex gap-1 p-1 bg-surface-container-high rounded-full flex-1">
              {(["roaster", "cafe"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={list === type}
                  onClick={() => chooseList(type)}
                  className={`flex-1 px-3 py-2 rounded-full text-sm font-semibold transition-colors ${
                    list === type ? activeColor[type] : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {countLabel(type)}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="lg:hidden p-2 text-on-surface-variant hover:text-on-surface"
              onClick={() => setShowList(false)}
              aria-label={t("closeList")}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex gap-2 flex-wrap">
            {[null, ...filters].map((value) => (
              <button
                key={value ?? "all"}
                type="button"
                aria-pressed={tag === value}
                onClick={() => setTag(tag === value ? null : value)}
                className={`px-3 py-1.5 rounded-full border text-[0.8125rem] transition-colors ${
                  tag === value
                    ? "bg-on-surface text-surface border-on-surface"
                    : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-on-surface/40 hover:text-on-surface"
                }`}
              >
                {value ? filterLabel(value) : t("filterAll")}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {inView[list].map((place) => <PlaceCard key={place.id} place={place} />)}
          {inView[list].length === 0 && (
            <p className="text-center text-on-surface-variant text-sm py-8">
              {t(list === "roaster" ? "noRoastersFilter" : "noCafesFilter")}
            </p>
          )}
          <Link
            href={list === "roaster" ? "/roasters" : "/cafes"}
            className="block py-3 text-center text-sm font-semibold text-primary hover:underline underline-offset-4"
          >
            {t("all")}
          </Link>
        </div>
      </aside>
    </main>
  );
}
