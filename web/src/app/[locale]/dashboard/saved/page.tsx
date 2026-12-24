import { getTranslations } from "next-intl/server";
import { CafeCard } from "@/components/cafes/CafeCard";
import { EmptyState, PageTitle, primaryButton, secondaryButton } from "@/components/dashboard/ui";
import { RoasterCard } from "@/components/roasters/RoasterCard";
import { Link } from "@/i18n/navigation";
import { CARD_IMAGE } from "@/lib/card-image";
import { requireDashboardUser, type DashboardPageProps } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { PUBLIC_REVIEWS } from "@/lib/demo";

export const dynamic = "force-dynamic";

export default async function SavedPlacesPage({ params }: DashboardPageProps) {
  const { locale } = await params;
  const userId = await requireDashboardUser(locale);

  const [t, nav, roasters, cafes] = await Promise.all([
    getTranslations({ locale, namespace: "dashboard" }),
    getTranslations({ locale, namespace: "nav" }),
    // Unpublished places have no public page to link to.
    db.savedRoaster.findMany({
      where: { userId, roaster: { status: "VERIFIED" } },
      include: { roaster: { include: { images: CARD_IMAGE } } },
      orderBy: { createdAt: "desc" },
    }),
    db.savedCafe.findMany({
      where: { userId, cafe: { status: "VERIFIED" } },
      include: { cafe: { include: { _count: { select: { roasters: true, reviews: { where: PUBLIC_REVIEWS } } } } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const ratings = await db.review.groupBy({
    by: ["cafeId"],
    where: { cafeId: { in: cafes.map((c) => c.cafeId) }, ...PUBLIC_REVIEWS },
    _avg: { rating: true },
  });

  return (
    <>
      <PageTitle title={t("savedTitle")} description={t("savedDesc")} />
      {roasters.length + cafes.length === 0 && (
        <EmptyState text={t("savedEmpty")}>
          <Link href="/cafes" className={primaryButton}>{t("browseCafes")}</Link>
          <Link href="/roasters" className={secondaryButton}>{t("browseRoasters")}</Link>
        </EmptyState>
      )}
      {roasters.length > 0 && (
        <section className="mb-14">
          <h2 className="mb-6 text-2xl">{nav("roasters")}</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {roasters.map(({ roaster }) => <RoasterCard key={roaster.id} roaster={roaster} />)}
          </div>
        </section>
      )}
      {cafes.length > 0 && (
        <section>
          <h2 className="mb-6 text-2xl">{nav("cafes")}</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {cafes.map(({ cafe }) => (
              <CafeCard
                key={cafe.id}
                cafe={{ ...cafe, averageRating: ratings.find((r) => r.cafeId === cafe.id)?._avg.rating ?? null }}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
