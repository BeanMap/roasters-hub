import { db } from "@/lib/db";
import type { EntityType } from "@prisma/client";

const DEFAULTS = { imageMaxTotal: 10, imageMaxPerUser: 1, imageMaxPerOwner: 3 };

/** Photo limits for one user on one place. The owner of the place gets the higher owner limit. */
export async function getImageLimits(entityType: EntityType, entityId: string, userId: string) {
  const place = entityType === "ROASTER" ? { roasterId: entityId } : { cafeId: entityId };
  const ownership = { where: { id: entityId, ownerId: userId } };
  const [settings, owned, total, userTotal] = await Promise.all([
    db.appSettings.findUnique({ where: { id: "singleton" } }),
    entityType === "ROASTER" ? db.roaster.count(ownership) : db.cafe.count(ownership),
    db.image.count({ where: { entityType, ...place, status: { not: "REJECTED" } } }),
    db.image.count({ where: { entityType, ...place, uploadedById: userId, status: { not: "REJECTED" } } }),
  ]);
  const limits = settings ?? DEFAULTS;
  return {
    total,
    userTotal,
    maxTotal: limits.imageMaxTotal,
    maxPerUser: owned > 0 ? limits.imageMaxPerOwner : limits.imageMaxPerUser,
  };
}
