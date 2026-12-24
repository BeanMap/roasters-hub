import { getTranslations } from "next-intl/server";
import { PlaceDashboard } from "@/components/dashboard/PlaceDashboard";
import { EmptyState, primaryButton, secondaryButton } from "@/components/dashboard/ui";
import { Link } from "@/i18n/navigation";
import { countryLabel } from "@/lib/countries";
import { pickOwned, requireDashboardUser, type DashboardPageProps } from "@/lib/dashboard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function RoasterDashboardPage({ params, searchParams }: DashboardPageProps) {
  const { locale } = await params;
  const userId = await requireDashboardUser(locale);

  const [profile, owned] = await Promise.all([
    db.userProfile.findUnique({ where: { id: userId }, select: { marketingConsent: true } }),
    db.roaster.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "asc" },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    }),
  ]);
  const roaster = pickOwned(owned, (await searchParams).id);

  if (!roaster) {
    const t = await getTranslations({ locale, namespace: "dashboard" });
    return (
      <EmptyState title={t("noRoasterTitle")} text={t("noRoasterDesc")}>
        <Link href="/register" className={primaryButton}>{t("registerRoaster")}</Link>
        <Link href="/roasters" className={secondaryButton}>{t("browseRoasters")}</Link>
      </EmptyState>
    );
  }

  const events = await db.profileEvent.groupBy({ by: ["type"], where: { roasterId: roaster.id }, _count: true });
  const count = (type: string) => events.find((e) => e.type === type)?._count ?? 0;
  const cover = roaster.images.find((i) => i.isPrimary);

  return (
    <PlaceDashboard
      key={roaster.id}
      owned={owned.map(({ id, name }) => ({ id, name }))}
      marketingConsent={profile?.marketingConsent ?? false}
      stats={[
        { label: "statViews", value: count("PAGE_VIEW") },
        { label: "statWebsite", value: count("WEBSITE_CLICK") },
        { label: "statShop", value: count("SHOP_CLICK") },
        { label: "statContact", value: count("CONTACT_CLICK") },
      ]}
      gallery={roaster.images.map(({ id, url, isPrimary, status }) => ({ id, url, isPrimary, status }))}
      place={{
        kind: "ROASTER",
        id: roaster.id,
        name: roaster.name,
        slug: roaster.slug,
        city: roaster.city,
        country: countryLabel(roaster.countryCode, locale, roaster.country),
        status: roaster.status,
        rejectedReason: roaster.rejectedReason,
        description: roaster.description ?? "",
        address: roaster.address ?? "",
        lat: roaster.lat,
        lng: roaster.lng,
        website: roaster.website ?? "",
        email: roaster.email ?? "",
        instagram: roaster.instagram ?? "",
        shopUrl: roaster.shopUrl ?? "",
        openingHours: roaster.openingHours,
        certifications: roaster.certifications,
        origins: roaster.origins,
        roastStyles: roaster.roastStyles,
        cover: cover ? { url: cover.url, id: cover.id } : null,
      }}
    />
  );
}
