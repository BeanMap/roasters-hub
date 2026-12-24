import { getTranslations } from "next-intl/server";
import { PlaceDashboard } from "@/components/dashboard/PlaceDashboard";
import { EmptyState, primaryButton, secondaryButton } from "@/components/dashboard/ui";
import { Link } from "@/i18n/navigation";
import { countryLabel } from "@/lib/countries";
import { pickOwned, requireDashboardUser, type DashboardPageProps } from "@/lib/dashboard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CafeDashboardPage({ params, searchParams }: DashboardPageProps) {
  const { locale } = await params;
  const userId = await requireDashboardUser(locale);

  const [profile, owned] = await Promise.all([
    db.userProfile.findUnique({ where: { id: userId }, select: { marketingConsent: true } }),
    db.cafe.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "asc" },
      include: { roasters: { include: { roaster: { select: { id: true, name: true, slug: true, city: true } } } } },
    }),
  ]);
  const cafe = pickOwned(owned, (await searchParams).id);

  if (!cafe) {
    const t = await getTranslations({ locale, namespace: "dashboard" });
    return (
      <EmptyState title={t("noCafeTitle")} text={t("noCafeDesc")}>
        <Link href="/register/cafe" className={primaryButton}>{t("registerCafe")}</Link>
        <Link href="/cafes" className={secondaryButton}>{t("browseCafes")}</Link>
      </EmptyState>
    );
  }

  const [events, gallery] = await Promise.all([
    db.cafeEvent.groupBy({ by: ["type"], where: { cafeId: cafe.id }, _count: true }),
    db.image.findMany({
      where: { cafeId: cafe.id },
      orderBy: { sortOrder: "asc" },
      select: { id: true, url: true, isPrimary: true, status: true },
    }),
  ]);
  const count = (type: string) => events.find((e) => e.type === type)?._count ?? 0;

  return (
    <PlaceDashboard
      key={cafe.id}
      owned={owned.map(({ id, name }) => ({ id, name }))}
      marketingConsent={profile?.marketingConsent ?? false}
      stats={[
        { label: "statViews", value: count("PAGE_VIEW") },
        { label: "statWebsite", value: count("WEBSITE_CLICK") },
        { label: "statContact", value: count("CONTACT_CLICK") },
      ]}
      gallery={gallery}
      place={{
        kind: "CAFE",
        id: cafe.id,
        name: cafe.name,
        slug: cafe.slug,
        city: cafe.city,
        country: countryLabel(cafe.countryCode, locale, cafe.country),
        status: cafe.status,
        rejectedReason: cafe.rejectedReason,
        description: cafe.description ?? "",
        address: cafe.address ?? "",
        lat: cafe.lat,
        lng: cafe.lng,
        website: cafe.website ?? "",
        email: cafe.email ?? "",
        instagram: cafe.instagram ?? "",
        phone: cafe.phone ?? "",
        openingHours: cafe.openingHours,
        services: cafe.services,
        cover: cafe.coverImageUrl ? { url: cafe.coverImageUrl, id: null } : null,
        roasters: cafe.roasters.map(({ roaster }) => roaster),
      }}
    />
  );
}
