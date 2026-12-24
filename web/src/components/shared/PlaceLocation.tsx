"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const MiniMap = dynamic(() => import("@/components/shared/MiniMap").then((m) => m.MiniMap), {
  ssr: false,
  loading: () => <div className="h-[260px] w-full animate-pulse rounded-2xl bg-surface-container" />,
});

/** Map preview on a profile, with links to the full map and to directions. */
export function PlaceLocation({ lat, lng, address }: { lat: number; lng: number; address: string }) {
  const t = useTranslations("profiles");
  return (
    <section>
      <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] mb-6">{t("location")}</h2>
      <MiniMap lat={lat} lng={lng} className="h-[260px] rounded-2xl" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-on-surface-variant">{address}</p>
        <div className="flex gap-5 text-sm font-semibold">
          <Link href={`/map?lat=${lat}&lng=${lng}&zoom=15`} className="text-primary hover:underline underline-offset-4">
            {t("viewOnMap")}
          </Link>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline underline-offset-4"
          >
            {t("directions")}
          </a>
        </div>
      </div>
    </section>
  );
}
