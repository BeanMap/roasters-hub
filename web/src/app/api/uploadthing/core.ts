import { z } from "zod";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@clerk/nextjs/server";
import { revalidateLocalized } from "@/lib/revalidate-localized";
import { db } from "@/lib/db";
import { ensureUserProfile, requireAdmin, requireWritable } from "@/lib/auth";
import { getImageLimits } from "@/lib/image-limits";
import { revalidateEntity } from "@/lib/revalidation";

const f = createUploadthing();

async function assertUploadsOpen() {
  await requireWritable().catch((error: Error) => {
    throw new UploadThingError(error.message);
  });
}

export const ourFileRouter = {
  roasterImage: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async ({ req }) => {
      const { userId } = await auth();
      if (!userId) throw new UploadThingError("Unauthorized");
      await assertUploadsOpen();

      const roasterId = req.headers.get("x-roaster-id");
      if (!roasterId) throw new UploadThingError("Missing roasterId");
      const owned = await db.roaster.findFirst({ where: { id: roasterId, ownerId: userId }, select: { id: true } });
      if (!owned) throw new UploadThingError("Forbidden");

      return { roasterId, userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await db.image.deleteMany({
        where: { roasterId: metadata.roasterId, entityType: "ROASTER", isPrimary: true },
      });

      await db.image.create({
        data: {
          roasterId: metadata.roasterId,
          url: file.ufsUrl,
          entityType: "ROASTER",
          uploadedById: metadata.userId,
          status: "APPROVED",
          isPrimary: true,
        },
      });

      await revalidateEntity("ROASTER", metadata.roasterId);

      return { url: file.ufsUrl };
    }),

  cafeImage: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      const { userId } = await auth();
      if (!userId) throw new UploadThingError("Unauthorized");
      await assertUploadsOpen();

      const cafeId = req.headers.get("x-cafe-id");
      if (!cafeId) throw new UploadThingError("Missing cafeId");

      const profile = await db.userProfile.findUnique({
        where: { id: userId },
        select: { ownedCafes: { select: { id: true } } },
      });
      const owns = profile?.ownedCafes.some((c) => c.id === cafeId);
      if (!owns) {
        throw new UploadThingError("Forbidden");
      }

      return { userId, cafeId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await db.cafe.update({
        where: { id: metadata.cafeId },
        data: { logoUrl: file.ufsUrl },
      });
      await revalidateEntity("CAFE", metadata.cafeId);
    }),

  adminImage: f({ image: { maxFileSize: "8MB", maxFileCount: 1 } })
    .middleware(async () => {
      let adminId: string;
      try {
        adminId = await requireAdmin();
      } catch {
        throw new UploadThingError("Admin access required");
      }
      return { userId: adminId };
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),

  defaultImage: f({ image: { maxFileSize: "8MB", maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      let adminId: string;
      try {
        adminId = await requireAdmin();
      } catch {
        throw new UploadThingError("Admin access required");
      }
      const entityType = req.headers.get("x-entity-type") as
        | "CAFE"
        | "ROASTER"
        | null;
      if (!entityType) throw new UploadThingError("Missing entity type");
      return { userId: adminId, entityType };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await db.image.create({
        data: {
          url: file.ufsUrl,
          entityType: metadata.entityType,
          uploadedById: metadata.userId,
          status: "APPROVED",
          isDefault: true,
        },
      });
      revalidateLocalized("/admin/images");
      return { url: file.ufsUrl };
    }),

  userImage: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .input(z.object({
      entityType: z.enum(["CAFE", "ROASTER"]),
      entityId: z.string().min(1),
    }))
    .middleware(async ({ input }) => {
      const { userId } = await auth();
      if (!userId) throw new UploadThingError("Unauthorized");
      await assertUploadsOpen();
      await ensureUserProfile(userId);
      const limits = await getImageLimits(input.entityType, input.entityId, userId);
      if (limits.total >= limits.maxTotal || limits.userTotal >= limits.maxPerUser) {
        throw new UploadThingError("Image limit reached");
      }

      return { userId, entityType: input.entityType, entityId: input.entityId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      try {
        const limits = await getImageLimits(metadata.entityType, metadata.entityId, metadata.userId);
        if (limits.total >= limits.maxTotal || limits.userTotal >= limits.maxPerUser) {
          throw new UploadThingError("Image limit reached");
        }

        await db.image.create({
          data: {
            url: file.ufsUrl,
            entityType: metadata.entityType,
            roasterId:
              metadata.entityType === "ROASTER" ? metadata.entityId : null,
            cafeId: metadata.entityType === "CAFE" ? metadata.entityId : null,
            uploadedById: metadata.userId,
            status: "PENDING",
            isDefault: false,
          },
        });
        await revalidateEntity(metadata.entityType, metadata.entityId);
      } catch (error) {
        console.error("[userImage onUploadComplete]", error);
        throw new UploadThingError("Failed to save photo. Please try again.");
      }
      return { url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
