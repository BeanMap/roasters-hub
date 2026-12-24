import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { DEMO_ERROR, DEMO_MODE } from "@/lib/demo";

/**
 * Make sure the signed-in Clerk user has a UserProfile row.
 *
 * Everything a user owns (saved places, reviews, photos, businesses) has a
 * foreign key to user_profiles, so call this before writing any of it. Nothing
 * else creates the row: without it the first save/upload/review of a regular
 * user fails.
 */
export async function ensureUserProfile(userId: string, role?: "ADMIN"): Promise<void> {
  const { db } = await import("@/lib/db");
  const existing = await db.userProfile.findUnique({
    where: { id: userId },
    select: { email: true, role: true },
  });
  if (existing?.email && (!role || existing.role === role)) return;

  const user = await currentUser();
  // `email` is unique and required, so a missing address needs a per-user placeholder.
  const placeholder = `${userId}@users.beanmap.invalid`;
  const email = user?.emailAddresses[0]?.emailAddress || placeholder;
  const write = (address: string) =>
    db.userProfile.upsert({
      where: { id: userId },
      update: { email: address, ...(role ? { role } : {}) },
      create: { id: userId, email: address, ...(role ? { role } : {}) },
    });
  try {
    await write(email);
  } catch (error) {
    // The address belongs to an older profile (e.g. the account was re-created in Clerk).
    if ((error as { code?: string }).code !== "P2002") throw error;
    await write(placeholder);
  }
}

/**
 * Require the caller to be an authenticated ADMIN.
 * Throws if not authenticated or role !== ADMIN.
 * Auto-creates UserProfile in DB on first call.
 * Returns the Clerk userId.
 */
export async function requireAdmin(): Promise<string> {
  const { userId, sessionClaims } = await auth();
  if (!userId) {
    throw new Error("Unauthorized: not signed in");
  }

  // Check role from session claims (set via Clerk Dashboard → Sessions → Edit session token)
  // Falls back to currentUser() if claims not configured yet
  const roleFromClaims = (sessionClaims as Record<string, unknown>)?.metadata as { role?: string } | undefined;
  if (roleFromClaims?.role === "ADMIN") {
    await ensureUserProfile(userId, "ADMIN");
    return userId;
  }

  const user = await currentUser();
  if (!user || user.publicMetadata?.role !== "ADMIN") {
    throw new Error("Forbidden: admin role required");
  }

  await ensureUserProfile(userId, "ADMIN");

  return userId;
}

/**
 * Require the caller to be an authenticated ADMIN with a redirect.
 * Use as a layout-level gate for admin pages (no manual checks per page).
 * Redirects to /sign-in if not authenticated, or / if not admin.
 * Returns user's first name for display in admin nav.
 */
export async function requireAdminPage(): Promise<string> {
  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/sign-in");

  const roleFromClaims = (sessionClaims as Record<string, unknown>)?.metadata as { role?: string } | undefined;
  if (roleFromClaims?.role === "ADMIN") {
    await ensureUserProfile(userId, "ADMIN");
    const user = await currentUser();
    return user?.firstName ?? "Admin";
  }

  const user = await currentUser();
  if (!user || user.publicMetadata?.role !== "ADMIN") redirect("/");

  await ensureUserProfile(userId, "ADMIN");

  return user.firstName ?? "Admin";
}

/**
 * Require the caller to be authenticated.
 * Returns the Clerk userId. Does NOT check role.
 */
export async function requireAuth(): Promise<string> {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized: not signed in");
  }
  return userId;
}

/** Demo: only admins may save anything. Deleting one's own data does not go through this. */
export async function requireWritable(): Promise<void> {
  if (!DEMO_MODE) return;
  try {
    await requireAdmin();
  } catch {
    throw new Error(DEMO_ERROR);
  }
}

/** requireAuth() + a guaranteed UserProfile row. Use before writing user-owned data. */
export async function requireUser(): Promise<string> {
  const userId = await requireAuth();
  await requireWritable();
  await ensureUserProfile(userId);
  return userId;
}

/**
 * Require the caller to be the owner of a specific roaster.
 * Returns the Clerk userId.
 */
export async function requireRoasterOwner(roasterId: string): Promise<string> {
  await requireWritable();
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized: not signed in");
  }

  // Lazy import to avoid circular dependency
  const { db } = await import("@/lib/db");
  const profile = await db.userProfile.findUnique({
    where: { id: userId },
    select: { ownedRoasters: { select: { id: true } } },
  });

  const owns = profile?.ownedRoasters.some((r) => r.id === roasterId);
  if (!owns) {
    throw new Error("Forbidden: not the owner of this roaster");
  }

  return userId;
}

/**
 * Require the caller to be the owner of a specific cafe.
 * Returns the Clerk userId.
 */
export async function requireCafeOwner(cafeId: string): Promise<string> {
  await requireWritable();
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized: not signed in");
  }

  const { db } = await import("@/lib/db");
  const profile = await db.userProfile.findUnique({
    where: { id: userId },
    select: { ownedCafes: { select: { id: true } } },
  });

  const owns = profile?.ownedCafes.some((c) => c.id === cafeId);
  if (!owns) {
    throw new Error("Forbidden: not the owner of this cafe");
  }

  return userId;
}
