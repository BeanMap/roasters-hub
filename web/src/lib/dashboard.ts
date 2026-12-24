import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { localePath } from "@/lib/seo";

export type DashboardPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ id?: string | string[] }>;
};

/** Layouts are not re-rendered on client navigation, so every dashboard page checks the session itself. */
export async function requireDashboardUser(locale: string): Promise<string> {
  const { userId } = await auth();
  if (!userId) redirect(localePath(locale, "/sign-in"));
  return userId;
}

/** The place asked for with `?id=`, or the first one the person owns. */
export function pickOwned<T extends { id: string }>(owned: T[], id: string | string[] | undefined): T | undefined {
  return owned.find((p) => p.id === id) ?? owned[0];
}
