"use server";

import { DEMO_MODE, demoBlocked } from "@/lib/demo";
import { revalidateLocalized } from "@/lib/revalidate-localized";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { generateUniqueSlug } from "@/lib/slug";
import { parsePostedHours } from "@/lib/opening-hours";
import { normalizeLocation } from "@/lib/country-codes";
import { ensureUserProfile, requireRoasterOwner } from "@/lib/auth";
import {
  CreateRoasterSchema,
  UpdateRoasterSchema,
  type ActionResult,
} from "@/types/actions";
import { sendNewRegistrationNotification } from "@/lib/email";

export async function createRoasterRegistration(
  formData: FormData,
): Promise<ActionResult<{ slug: string }>> {
  if (DEMO_MODE) return demoBlocked();
  try {
    const isOwner = formData.get("isOwner") === "true";

    let userId: string | undefined;
    if (isOwner) {
      const session = await auth();
      userId = session.userId ?? undefined;
      if (!userId) {
        return {
          success: false,
          error: "You must be signed in to register as the owner. Please sign in and try again.",
        };
      }
    }

    const raw: Record<string, unknown> = {
      name: formData.get("name"),
      description: formData.get("description"),
      country: formData.get("country"),
      city: formData.get("city"),
      address: formData.get("address") || undefined,
      lat: formData.get("lat") || undefined,
      lng: formData.get("lng") || undefined,
      website: formData.get("website"),
      email: formData.get("email"),
      instagram: formData.get("instagram"),
      shopUrl: formData.get("shopUrl"),
      certifications: formData.getAll("certifications"),
      origins: formData.getAll("origins"),
      roastStyles: formData.getAll("roastStyles"),
      openingHours: formData.get("openingHours") || undefined,
    };

    const parsed = CreateRoasterSchema.safeParse(raw);

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<
          string,
          string[]
        >,
      };
    }

    const { name, city, description, openingHours: hoursRaw, ...rest } = parsed.data;

    if (userId) await ensureUserProfile(userId);

    const slug = await generateUniqueSlug(name, city);

    const openingHours = parsePostedHours(hoursRaw);

    const roaster = await db.roaster.create({
      data: {
        name,
        slug,
        ...normalizeLocation({ country: rest.country, city }),
        description: description || null,
        address: rest.address || null,
        lat: typeof rest.lat === "number" ? rest.lat : null,
        lng: typeof rest.lng === "number" ? rest.lng : null,
        website: rest.website || null,
        email: rest.email || null,
        instagram: rest.instagram || null,
        shopUrl: rest.shopUrl || null,
        certifications: rest.certifications,
        origins: rest.origins,
        roastStyles: rest.roastStyles,
        openingHours,
        ownerId: userId ?? null,
      },
    });

    revalidateLocalized("/admin/pending");
    revalidateLocalized("/admin");

    // Awaited: a serverless function may be frozen as soon as the response is sent.
    await sendNewRegistrationNotification({
      kind: "roaster",
      name,
      city,
      country: rest.country,
    });

    return { success: true, data: { slug: roaster.slug } };
  } catch (error) {
    console.error("[createRoasterRegistration]", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

export async function updateRoasterProfile(
  roasterId: string,
  formData: FormData,
): Promise<ActionResult<{ slug: string }>> {
  try {
    await requireRoasterOwner(roasterId);

    const raw = {
      description: formData.get("description"),
      address: formData.get("address") || undefined,
      lat: formData.get("lat") || undefined,
      lng: formData.get("lng") || undefined,
      website: formData.get("website"),
      email: formData.get("email"),
      instagram: formData.get("instagram"),
      shopUrl: formData.get("shopUrl"),
      certifications: formData.getAll("certifications"),
      origins: formData.getAll("origins"),
      roastStyles: formData.getAll("roastStyles"),
    };

    const parsed = UpdateRoasterSchema.safeParse(raw);

    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<
          string,
          string[]
        >,
      };
    }

    const data = parsed.data;

    const roaster = await db.roaster.update({
      where: { id: roasterId },
      data: {
        description: data.description || null,
        address: data.address || null,
        lat: typeof data.lat === "number" ? data.lat : null,
        lng: typeof data.lng === "number" ? data.lng : null,
        website: data.website || null,
        email: data.email || null,
        instagram: data.instagram || null,
        shopUrl: data.shopUrl || null,
        certifications: data.certifications,
        origins: data.origins,
        roastStyles: data.roastStyles,
        // Absent field = keep the stored hours.
        openingHours: parsePostedHours(String(formData.get("openingHours") ?? "")),
      },
      select: { slug: true },
    });

    revalidateLocalized("/");
    revalidateLocalized("/roasters");
    revalidateLocalized(`/roasters/${roaster.slug}`);
    revalidateLocalized("/map");
    revalidateLocalized("/dashboard/roaster");

    return { success: true, data: { slug: roaster.slug } };
  } catch (error) {
    console.error("[updateRoasterProfile]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function deleteRoasterImage(
  roasterId: string,
  imageId: string,
): Promise<ActionResult> {
  try {
    await requireRoasterOwner(roasterId);

    const image = await db.image.findFirst({
      where: { id: imageId, roasterId, entityType: "ROASTER" },
    });
    if (!image) {
      return { success: false, error: "Image not found" };
    }

    await db.image.delete({ where: { id: imageId } });

    const roaster = await db.roaster.findUnique({
      where: { id: roasterId },
      select: { slug: true },
    });

    revalidateLocalized("/");
    revalidateLocalized("/roasters");
    revalidateLocalized(`/roasters/${roaster?.slug}`);
    revalidateLocalized("/map");
    revalidateLocalized("/dashboard/roaster");

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[deleteRoasterImage]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function revalidateAfterUpload(
  roasterId: string,
): Promise<ActionResult> {
  try {
    await requireRoasterOwner(roasterId);

    const roaster = await db.roaster.findUnique({
      where: { id: roasterId },
      select: { slug: true },
    });

    revalidateLocalized("/");
    revalidateLocalized("/roasters");
    revalidateLocalized(`/roasters/${roaster?.slug}`);
    revalidateLocalized("/map");
    revalidateLocalized("/dashboard/roaster");

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[revalidateAfterUpload]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}
