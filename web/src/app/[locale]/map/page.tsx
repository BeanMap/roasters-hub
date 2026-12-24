import { Suspense } from "react";
import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { PUBLIC_REVIEWS } from "@/lib/demo";
import { publicPhoto } from "@/lib/photos";
import { normalizeAmenities } from "@/lib/amenities";
import { countryLabel } from "@/lib/countries";
import { buildAlternates, buildOpenGraph, seoKeywords } from "@/lib/seo";
import { MapContent } from "./MapContent";
import { CARD_IMAGE } from "@/lib/card-image";
import { Header } from "@/components/shared/Header";
import type { MapPlace } from "@/types/map";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "map" });
  const title = t("title");
  const description = t("description");
  return {
    title,
    description,
    keywords: seoKeywords("map"),
    alternates: buildAlternates(locale, "/map"),
    openGraph: buildOpenGraph(title, description),
  };
}

export const revalidate = 3600;

const LOCATED = { status: "VERIFIED" as const, lat: { not: null }, lng: { not: null } };
const APPROVED_RATINGS = { where: PUBLIC_REVIEWS, select: { rating: true } };

const average = (reviews: { rating: number }[]) =>
  reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;

export default async function MapPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "map" });

  const base = { id: true, name: true, slug: true, city: true, country: true, countryCode: true, lat: true, lng: true, coverImageUrl: true } as const;
  const [roasters, cafes] = await Promise.all([
    db.roaster.findMany({
      where: LOCATED,
      orderBy: { name: "asc" },
      select: { ...base, certifications: true, images: { ...CARD_IMAGE, select: { url: true } }, reviews: APPROVED_RATINGS },
    }),
    db.cafe.findMany({
      where: LOCATED,
      orderBy: { name: "asc" },
      select: { ...base, logoUrl: true, services: true, reviews: APPROVED_RATINGS },
    }),
  ]);

  // Only what the map shows is sent to the browser (no e-mails, notes or rejection reasons).
  const common = (p: (typeof roasters)[number] | (typeof cafes)[number]) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    city: p.city,
    country: countryLabel(p.countryCode, locale, p.country),
    lat: p.lat!,
    lng: p.lng!,
    rating: average(p.reviews),
  });
  const places: MapPlace[] = [
    ...roasters.map((r) => ({
      ...common(r),
      type: "roaster" as const,
      image: publicPhoto(r.images[0]?.url) ?? publicPhoto(r.coverImageUrl),
      tags: r.certifications,
    })),
    ...cafes.map((c) => ({
      ...common(c),
      type: "cafe" as const,
      image: publicPhoto(c.coverImageUrl) ?? publicPhoto(c.logoUrl),
      tags: normalizeAmenities(c.services),
    })),
  ];

  return (
    <div className="full-height-page flex-1 min-h-0 flex flex-col">
      <Header />
      <h1 className="sr-only">{t("title")}</h1>
      {/* MapContent reads ?lat=&lng=&zoom= (deep links from profiles). */}
      <Suspense fallback={<div className="flex-1 bg-surface-container-low" />}>
        <MapContent places={places} />
      </Suspense>
    </div>
  );
}
