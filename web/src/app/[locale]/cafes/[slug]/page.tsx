import { cityUrlSlug } from "@/lib/catalog";
import { notFound, permanentRedirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OpeningHours } from "@/components/shared/OpeningHours";
import { PlaceLocation } from "@/components/shared/PlaceLocation";
import { amenityKey, normalizeAmenities, servingKey } from "@/lib/amenities";
import { countryLabel } from "@/lib/countries";
import { parseOpeningHours, toSchemaOpeningHours } from "@/lib/opening-hours";
import { ReviewSection } from "@/components/shared/ReviewSection";
import { ImageGallery } from "@/components/shared/ImageGallery";
import { AddPhotoButton } from "@/components/shared/AddPhotoButton";
import { AmenityIcon } from "@/components/cafes/AmenityIcon";
import { VerifiedBadge } from "@/components/roasters/VerifiedBadge";
import { CafeProfileTracker } from "@/components/cafes/CafeProfileTracker";
import { CafeTrackedLink } from "@/components/cafes/CafeTrackedLink";
import { SaveCafeButton } from "@/components/cafes/SaveCafeButton";
import { LocalBusinessJsonLd, BreadcrumbJsonLd, ReviewJsonLd } from "@/components/shared/JsonLd";
import { buildAlternates, buildCanonical, buildOgImage, buildOpenGraph, localePath, seoKeywords } from "@/lib/seo";
import { db } from "@/lib/db";
import { DEMO_MODE, PUBLIC_REVIEWS } from "@/lib/demo";
import { publicPhoto } from "@/lib/photos";
import { EntryNotice } from "@/components/shared/EntryNotice";
import { PhotoLabel } from "@/components/shared/PhotoLabel";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const cafe = await db.cafe.findUnique({
    where: { slug, status: "VERIFIED" },
    select: { name: true, city: true, country: true, countryCode: true, description: true, coverImageUrl: true },
  });
  const t = await getTranslations({ locale, namespace: "profiles" });
  if (!cafe) return { title: t("cafeNotFound"), robots: { index: false } };
  const country = countryLabel(cafe.countryCode, locale, cafe.country);
  const title = t("cafeMetaTitle", { name: cafe.name, city: cafe.city, country });
  const description = cafe.description || t("cafeMetaDescription", { name: cafe.name, city: cafe.city, country });

  const ogImageUrl = publicPhoto(cafe.coverImageUrl);
  const ogImages = ogImageUrl
    ? [buildOgImage(ogImageUrl, cafe.name)]
    : undefined;

  return {
    title,
    description,
    keywords: seoKeywords("cafes"),
    alternates: buildAlternates(locale, `/cafes/${slug}`),
    openGraph: buildOpenGraph(title, description, ogImages, "profile"),
    twitter: {
      card: "summary_large_image" as const,
      site: "@beanmap",
      title,
      description,
      ...(ogImages ? { images: ogImages } : {}),
    },
  };
}

export async function generateStaticParams() {
  try {
    const cafes = await db.cafe.findMany({
      where: { status: "VERIFIED" },
      select: { slug: true },
    });
    return cafes.map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

export default async function CafeProfilePage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "profiles" });
  const tDemo = await getTranslations({ locale, namespace: "demo" });
  const tFilters = await getTranslations({ locale, namespace: "filters" });

  const cafe = await db.cafe.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        country: true,
        countryCode: true,
        city: true,
        address: true,
        lat: true,
        lng: true,
        website: true,
        instagram: true,
        phone: true,
        coverImageUrl: true,
        openingHours: true,
        serving: true,
          services: true,
          sourceUrl: true,
          status: true,
          ownerId: true,
          featured: true,
          createdAt: true,
          updatedAt: true,
          roasters: {
            where: { roaster: { status: "VERIFIED" } },
            include: {
              roaster: {
                select: { id: true, name: true, slug: true, city: true, country: true, countryCode: true },
              },
            },
          },
        },
    });

  if (!cafe || cafe.status !== "VERIFIED") {
    const slugRedirect = await db.slugRedirect.findUnique({ where: { fromSlug: slug } });
    if (slugRedirect?.entityType === "cafe") permanentRedirect(localePath(locale, `/cafes/${slugRedirect.toSlug}`));
    notFound();
  }

  let galleryImages: { id: string; url: string; isPrimary: boolean }[] = [];
  try {
    galleryImages = await db.image.findMany({
      where: { cafeId: cafe.id, status: "APPROVED" },
      orderBy: { sortOrder: "asc" },
      select: { id: true, url: true, isPrimary: true },
    });
  } catch {
    // gallery not available — graceful fallback
  }
  galleryImages = galleryImages.filter((image) => publicPhoto(image.url));

  let approvedReviews: { id: string; authorName: string; rating: number; comment: string | null; createdAt: Date }[] = [];
  try {
    const rows = await db.review.findMany({
      where: { cafeId: cafe.id, ...PUBLIC_REVIEWS },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, authorName: true, rating: true, comment: true, createdAt: true },
    });
    approvedReviews = rows;
  } catch {
    // reviews migration may not be applied yet
  }

  const avgRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length
      : null;

  const serializedReviews = approvedReviews.map((r) => ({
    id: r.id,
    authorName: r.authorName,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
  }));

  // "Verified" means the owner confirmed the entry, not just that it is published.
  const isVerified = !DEMO_MODE && cafe.ownerId !== null;
  const country = countryLabel(cafe.countryCode, locale, cafe.country);
  const instagram = cafe.instagram?.replace(/^@/, "");
  const hours = parseOpeningHours(cafe.openingHours);
  const imageUrl = publicPhoto(cafe.coverImageUrl) ?? galleryImages.find((i) => i.isPrimary)?.url ?? galleryImages[0]?.url;
  const amenities = normalizeAmenities(cafe.services).map((value) => ({
    value,
    label: amenityKey(value) ? tFilters(`amenity.${value}` as "amenity.wifi") : value,
  }));
  const servingLabel = (value: string) => {
    const key = servingKey(value);
    return key ? tFilters(`serving.${key}` as "serving.espresso") : value;
  };
  const profileUrl = buildCanonical(locale, `/cafes/${slug}`);
  const sameAs = [cafe.website, instagram && `https://instagram.com/${instagram}`].filter(Boolean) as string[];

  return (
    <>
      <LocalBusinessJsonLd
        name={cafe.name}
        url={profileUrl}
        description={cafe.description}
        address={cafe.address}
        city={cafe.city}
        country={cafe.countryCode}
        image={imageUrl}
        lat={cafe.lat}
        lng={cafe.lng}
        openingHours={toSchemaOpeningHours(cafe.openingHours)}
        rating={avgRating !== null ? { average: avgRating, count: approvedReviews.length } : null}
        telephone={cafe.phone}
        sameAs={sameAs}
        type="CafeOrCoffeeShop"
      />
      <BreadcrumbJsonLd
        items={[
          { name: t("home"), url: buildCanonical(locale) },
          { name: t("cafes"), url: buildCanonical(locale, "/cafes") },
          { name: cafe.name, url: profileUrl },
        ]}
      />
      {approvedReviews.slice(0, 5).map((review) => (
        <ReviewJsonLd
          key={review.id}
          itemReviewed={cafe.name}
          url={profileUrl}
          author={review.authorName}
          rating={review.rating}
          reviewBody={review.comment}
          datePublished={review.createdAt.toISOString()}
        />
      ))}
      <Header />
      <CafeProfileTracker cafeId={cafe.id} />

      {/* Breadcrumb */}
      <div className="w-full max-w-7xl mx-auto px-6 pt-8">
        <nav className="flex flex-wrap label-mono text-outline gap-2">
          <Link className="hover:text-primary transition-colors" href="/">{t("home")}</Link>
          <span>›</span>
          <Link className="hover:text-primary transition-colors" href="/cafes">{t("cafes")}</Link>
          <span>›</span>
          <Link
            className="hover:text-primary transition-colors"
            href={`/cafes/country/${cafe.countryCode}`}
          >
            {country}
          </Link>
          <span>›</span>
          <Link
            className="hover:text-primary transition-colors"
            href={`/cafes/country/${cafe.countryCode}/city/${cityUrlSlug(cafe.city)}`}
          >
            {cafe.city}
          </Link>
          <span>›</span>
          <span className="text-on-surface">{cafe.name}</span>
        </nav>
      </div>

      {/* Hero */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 mt-6">
      <header className="w-full h-[360px] md:h-[480px] relative overflow-hidden rounded-2xl">
        <div className="absolute inset-0 bg-[#2a1f19]">
          {imageUrl && (
            <Image
              src={imageUrl}
              alt={cafe.name}
              fill
              className="object-cover opacity-80"
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority
            />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#1f1611]/90 via-[#1f1611]/30 to-transparent" />
        <PhotoLabel url={imageUrl} className="absolute top-6 left-6 z-10" />
        <div className="h-full px-6 md:px-10 relative flex flex-col justify-end pb-8 md:pb-12">
          {isVerified && (
            <div className="absolute top-6 right-6">
              <VerifiedBadge size="md" />
            </div>
          )}
          <h1 className="text-[clamp(2.5rem,7vw,5.75rem)] text-[#fbf8f3] leading-[0.9] tracking-[-0.05em] mb-5">
            {cafe.name}
          </h1>
          <div className="flex flex-wrap items-center text-[#f5efe6]/85 gap-2 label-mono text-[0.75rem]">
            <svg className="w-5 h-5 text-primary-fixed-dim" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
            {cafe.city} — {country}
            {avgRating !== null && (
              <span className="ml-2 text-[#f2a77d]">
                ★ {avgRating.toFixed(1)} · {t("reviewCount", { count: approvedReviews.length })}</span>
            )}
          </div>
        </div>
      </header>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-16">
        {/* Left Column */}
        <div className="space-y-16">
          {!isVerified && <EntryNotice />}
          {/* About */}
          {cafe.description && (
            <section>
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] mb-6">{t("about", { name: cafe.name })}</h2>
              <p className="text-lg md:text-xl leading-relaxed text-on-surface-variant max-w-[62ch]">
                {cafe.description}
              </p>
            </section>
          )}

          {/* Gallery */}
          {galleryImages.length > 0 && (
            <section>
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] mb-6">{DEMO_MODE ? tDemo("photos") : t("photos")}</h2>
              <ImageGallery images={galleryImages} name={cafe.name} />
            </section>
          )}

          {!DEMO_MODE && (
            <div className="mb-8">
              <AddPhotoButton entityType="CAFE" entityId={cafe.id} />
            </div>
          )}

          {/* What they serve + Amenities */}
          {(cafe.serving.length > 0 || cafe.services.length > 0) && (
            <section className="grid gap-6 sm:grid-cols-2">
              {cafe.serving.length > 0 && (
                <div>
                  <h3 className="text-2xl mb-4">{t("whatTheyServe")}</h3>
                  <div className="flex flex-wrap gap-2">
                    {cafe.serving.map((item) => (
                      <span key={item} className="bg-surface-container text-sm px-3 py-1 rounded-full">
                        {servingLabel(item)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {cafe.services.length > 0 && (
                <div>
                  <h3 className="text-2xl mb-4">{t("amenities")}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {amenities.map((item) => (
                      <div key={item.value} className="flex items-center gap-2 text-sm text-on-surface-variant">
                        <AmenityIcon service={item.value} className="w-5 h-5 text-on-surface-variant/60 shrink-0" />
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Opening hours */}
          {hours && (
            <section>
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] mb-6">{t("openingHours")}</h2>
              <OpeningHours view={hours} />
            </section>
          )}

          {cafe.lat !== null && cafe.lng !== null && (
            <PlaceLocation
              lat={cafe.lat}
              lng={cafe.lng}
              address={[cafe.address, cafe.city, country].filter(Boolean).join(", ")}
            />
          )}

          {/* Reviews */}
          {(!DEMO_MODE || approvedReviews.length > 0) && (
            <ReviewSection reviews={serializedReviews} averageRating={avgRating} cafeId={cafe.id} />
          )}

          {/* Roasters we serve */}
          <section>
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] mb-6">{t("roastersWeServe")}</h2>
            {cafe.roasters.length === 0 ? (
              <p className="text-on-surface-variant/60 text-sm">{t("noRoastersListed")}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {cafe.roasters.map(({ roaster }) => (
                  <Link
                    key={roaster.id}
                    href={`/roasters/${roaster.slug}`}
                    className="bg-surface-container rounded-xl p-4 hover:bg-surface-container-high transition-colors"
                  >
                    <p className="font-medium">{roaster.name}</p>
                    <p className="text-sm text-on-surface-variant/60">
                      {roaster.city}, {countryLabel(roaster.countryCode, locale, roaster.country)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column — Sticky Sidebar */}
        <aside className="relative">
          <div className="sticky top-24 space-y-8">
            <div className="bg-surface-container-lowest editorial-shadow rounded-2xl p-8 border border-outline-variant/10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h4 className="font-headline text-2xl font-bold tracking-tight">{cafe.name}</h4>
                  <p className="text-sm text-on-surface-variant/70">{t("specialtyCoffeeCafe")}</p>
                </div>
                {isVerified && (
                  <svg className="w-6 h-6 text-secondary" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                  </svg>
                )}
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-on-surface-variant/40 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                  </svg>
                  <p className="text-sm text-on-surface-variant">{cafe.city}, {country}</p>
                </div>
                {cafe.address && (
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-on-surface-variant/40 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                    </svg>
                    <p className="text-sm text-on-surface-variant">{cafe.address}</p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {cafe.website && (
                  <CafeTrackedLink
                    href={cafe.website}
                    cafeId={cafe.id}
                    eventType="WEBSITE_CLICK"
                    className="w-full bg-primary text-on-primary py-3.5 rounded-lg font-medium text-sm hover:bg-primary-container transition-all shadow-lg shadow-primary/10 block text-center"
                  >
                    {t("visitWebsite")}
                  </CafeTrackedLink>
                )}
                {!DEMO_MODE && <SaveCafeButton cafeId={cafe.id} />}
              </div>

              {(cafe.instagram || cafe.phone) && (
                <div className="flex flex-wrap items-center gap-4 mt-8 pt-8 border-t border-surface-container">
                  {cafe.instagram && (
                    <CafeTrackedLink
                      href={`https://instagram.com/${instagram}`}
                      cafeId={cafe.id}
                      eventType="CONTACT_CLICK"
                      className="text-on-surface-variant/60 hover:text-primary transition-colors text-sm"
                    >
                      @{instagram}
                    </CafeTrackedLink>
                  )}
                  {cafe.phone && (
                    <CafeTrackedLink
                      href={`tel:${cafe.phone.replace(/[^+\d]/g, "")}`}
                      cafeId={cafe.id}
                      eventType="CONTACT_CLICK"
                      className="text-on-surface-variant/60 hover:text-primary transition-colors text-sm"
                    >
                      {cafe.phone}
                    </CafeTrackedLink>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>
      </main>

      <Footer />
    </>
  );
}
