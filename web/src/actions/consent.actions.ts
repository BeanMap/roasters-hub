"use server";

import { DEMO_MODE, demoBlocked } from "@/lib/demo";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { ensureUserProfile } from "@/lib/auth";
import { type ActionResult } from "@/types/actions";

export async function toggleMarketingConsent(
  value: boolean,
): Promise<ActionResult> {
  // Withdrawing consent must always work.
  if (DEMO_MODE && value) return demoBlocked();
  try {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    await ensureUserProfile(userId);
    await db.userProfile.update({
      where: { id: userId },
      data: { marketingConsent: value },
    });

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[toggleMarketingConsent]", error);
    return {
      success: false,
      error: "Something went wrong",
    };
  }
}
