import { revalidateLocalized } from "@/lib/revalidate-localized";
import { db } from "@/lib/db";

export async function revalidateEntity(
  entityType: "ROASTER" | "CAFE",
  entityId: string,
): Promise<void> {
  if (entityType === "ROASTER") {
    const roaster = await db.roaster.findUnique({
      where: { id: entityId },
      select: { slug: true },
    });
    if (roaster?.slug) revalidateLocalized(`/roasters/${roaster.slug}`);
    revalidateLocalized("/roasters");
    revalidateLocalized("/admin/roasters");
    revalidateLocalized(`/admin/roasters/${entityId}`);
    revalidateLocalized("/dashboard/roaster");
  } else {
    const cafe = await db.cafe.findUnique({
      where: { id: entityId },
      select: { slug: true },
    });
    if (cafe?.slug) revalidateLocalized(`/cafes/${cafe.slug}`);
    revalidateLocalized("/cafes");
    revalidateLocalized("/admin/cafes");
    revalidateLocalized(`/admin/cafes/${entityId}`);
    revalidateLocalized("/dashboard/cafe");
  }
  revalidateLocalized("/");
  revalidateLocalized("/map");
}
