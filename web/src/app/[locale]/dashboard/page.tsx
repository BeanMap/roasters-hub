import { redirect } from "next/navigation";
import { requireDashboardUser } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { localePath } from "@/lib/seo";

/** Sends people to what they own; everyone else lands on their saved places. */
export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const userId = await requireDashboardUser(locale);

  const [roasters, cafes] = await Promise.all([
    db.roaster.count({ where: { ownerId: userId } }),
    db.cafe.count({ where: { ownerId: userId } }),
  ]);
  redirect(localePath(locale, roasters ? "/dashboard/roaster" : cafes ? "/dashboard/cafe" : "/dashboard/saved"));
}
