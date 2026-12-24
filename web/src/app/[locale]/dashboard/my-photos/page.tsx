import { getFormatter, getTranslations } from "next-intl/server";
import { EmptyState, PageTitle, primaryButton, secondaryButton } from "@/components/dashboard/ui";
import { Link } from "@/i18n/navigation";
import { requireDashboardUser, type DashboardPageProps } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { MyPhotosClient } from "./client";

export const dynamic = "force-dynamic";

export default async function MyPhotosPage({ params }: DashboardPageProps) {
  const { locale } = await params;
  const userId = await requireDashboardUser(locale);
  const [t, format, images] = await Promise.all([
    getTranslations({ locale, namespace: "dashboard" }),
    getFormatter({ locale }),
    db.image.findMany({
      where: { uploadedById: userId, isDefault: false },
      orderBy: { createdAt: "desc" },
      select: { id: true, url: true, status: true, createdAt: true, roasterId: true, cafeId: true },
    }),
  ]);

  if (images.length === 0) {
    return (
      <>
        <PageTitle title={t("photosTitle")} description={t("photosDesc")} />
        <EmptyState text={t("photosEmpty")}>
          <Link href="/cafes" className={primaryButton}>{t("browseCafes")}</Link>
          <Link href="/roasters" className={secondaryButton}>{t("browseRoasters")}</Link>
        </EmptyState>
      </>
    );
  }

  const ids = (key: "roasterId" | "cafeId") => images.flatMap((i) => i[key] ?? []);
  const select = { id: true, name: true, slug: true, status: true } as const;
  const [roasters, cafes] = await Promise.all([
    db.roaster.findMany({ where: { id: { in: ids("roasterId") } }, select }),
    db.cafe.findMany({ where: { id: { in: ids("cafeId") } }, select }),
  ]);

  return (
    <>
      <PageTitle title={t("photosTitle")} description={t("photosDesc")} />
      <MyPhotosClient
        photos={images.map((img) => {
          const place = img.roasterId ? roasters.find((r) => r.id === img.roasterId) : cafes.find((c) => c.id === img.cafeId);
          return {
            id: img.id,
            url: img.url,
            status: img.status,
            date: format.dateTime(img.createdAt, { dateStyle: "medium" }),
            name: place?.name ?? null,
            href: place?.status === "VERIFIED" ? `/${img.roasterId ? "roasters" : "cafes"}/${place.slug}` : null,
          };
        })}
      />
    </>
  );
}
