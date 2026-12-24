"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { revalidateLocalized } from "@/lib/revalidate-localized";
import { db } from "@/lib/db";

export async function deleteAccount(): Promise<{ success: boolean; error?: string }> {
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: "Unauthorized" };
    }

    const profile = await db.userProfile.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    // All or nothing: a failure half-way must not leave a partly deleted account.
    await db.$transaction([
      db.savedRoaster.deleteMany({ where: { userId } }),
      db.savedCafe.deleteMany({ where: { userId } }),
      // Listings stay public, without an owner.
      db.roaster.updateMany({ where: { ownerId: userId }, data: { ownerId: null } }),
      db.cafe.updateMany({ where: { ownerId: userId }, data: { ownerId: null } }),
      // The UI promises reviews and photos are removed; photos would also block
      // deleting the profile (required foreign key).
      db.review.deleteMany({ where: { userId } }),
      db.image.deleteMany({ where: { uploadedById: userId, isDefault: false } }),
      ...(profile?.email
        ? [db.newsletterSubscriber.deleteMany({ where: { email: profile.email } })]
        : []),
      db.userProfile.deleteMany({ where: { id: userId } }),
    ]);

    // Throws on failure, so the user is told to contact support instead of "deleted".
    const client = await clerkClient();
    await client.users.deleteUser(userId);

    revalidateLocalized("/");
    revalidateLocalized("/roasters");
    revalidateLocalized("/cafes");

    return { success: true };
  } catch (err) {
    console.error("[deleteAccount] error:", err);
    return { success: false, error: "Failed to delete account. Please contact support." };
  }
}
