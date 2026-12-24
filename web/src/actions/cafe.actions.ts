"use server";

import { DEMO_MODE, demoBlocked } from "@/lib/demo";
import { revalidateLocalized } from "@/lib/revalidate-localized";
import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ensureUserProfile, requireAdmin, requireCafeOwner } from "@/lib/auth";
import { sendListingRejectedEmail, sendListingVerifiedEmail, sendNewRegistrationNotification } from "@/lib/email";
import { generateUniqueCafeSlug } from "@/lib/slug";
import { normalizeAmenities } from "@/lib/amenities";
import { parsePostedHours } from "@/lib/opening-hours";
import { normalizeLocation, normalizeLocationPatch } from "@/lib/country-codes";
import { CreateCafeSchema, UpdateCafeSchema, type ActionResult } from "@/types/actions";

export async function createCafe(
  formData: FormData,
): Promise<ActionResult<{ slug: string }>> {
  if (DEMO_MODE) return demoBlocked();
  try {
    const isOwner = formData.get("isOwner") === "true";

    const raw = {
      name: formData.get("name"),
      description: formData.get("description"),
      country: formData.get("country"),
      city: formData.get("city"),
      address: formData.get("address"),
      lat: formData.get("lat") || undefined,
      lng: formData.get("lng") || undefined,
      website: formData.get("website"),
      instagram: formData.get("instagram"),
      phone: formData.get("phone"),
      email: formData.get("email") || undefined,
      openingHours: formData.get("openingHours") || undefined,
      services: formData.get("services") || undefined,
    };

    const parsed = CreateCafeSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { name, description, country, city, address, lat, lng, website, instagram, phone, email, openingHours: hoursRaw, services: servicesRaw } =
      parsed.data;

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

    if (userId) await ensureUserProfile(userId);

    const location = normalizeLocation({ country, city });
    const slug = await generateUniqueCafeSlug(name, location.city);

    const openingHours = parsePostedHours(hoursRaw);
    const services = normalizeAmenities((servicesRaw ?? "").split(","));

    const cafe = await db.cafe.create({
      data: {
        name,
        slug,
        description: description || null,
        country: location.country,
        countryCode: location.countryCode,
        city: location.city,
        address: address || null,
        lat: typeof lat === "number" ? lat : null,
        lng: typeof lng === "number" ? lng : null,
        website: website || null,
        instagram: instagram || null,
        phone: phone || null,
        email: email || null,
        status: "PENDING",
        openingHours,
        services,
        ownerId: userId ?? null,
      },
    });

    if (userId) {
      await db.userProfile.updateMany({
        where: { id: userId, role: { not: "ADMIN" } },
        data: { role: "CAFE" },
      });
    }

    revalidateLocalized("/admin/cafes");
    revalidateLocalized("/admin");
    await sendNewRegistrationNotification({ kind: "cafe", name, city: location.city, country: location.country });
    return { success: true, data: { slug: cafe.slug } };
  } catch (error) {
    console.error("[createCafe]", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

export async function updateCafe(cafeId: string, formData: FormData): Promise<ActionResult> {
  try {
    await requireCafeOwner(cafeId);

    const raw = {
      description: formData.get("description"),
      address: formData.get("address"),
      lat: formData.get("lat") || undefined,
      lng: formData.get("lng") || undefined,
      website: formData.get("website"),
      instagram: formData.get("instagram"),
      phone: formData.get("phone"),
    };

    const parsed = UpdateCafeSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const cafe = await db.cafe.update({
      where: { id: cafeId },
      data: {
        description: parsed.data.description || null,
        address: parsed.data.address || null,
        lat: typeof parsed.data.lat === "number" ? parsed.data.lat : null,
        lng: typeof parsed.data.lng === "number" ? parsed.data.lng : null,
        website: parsed.data.website || null,
        instagram: parsed.data.instagram || null,
        phone: parsed.data.phone || null,
      },
      select: { slug: true },
    });

    revalidateLocalized("/cafes");
    revalidateLocalized(`/cafes/${cafe.slug}`);
    revalidateLocalized("/map");
    return { success: true, data: undefined };
  } catch (error) {
    console.error("[updateCafe]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function verifyCafe(cafeId: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const cafe = await db.cafe.update({
      where: { id: cafeId },
      data: { status: "VERIFIED", verifiedAt: new Date(), rejectedAt: null, rejectedReason: null },
      select: { slug: true, name: true, email: true },
    });
    if (cafe.email) {
      await sendListingVerifiedEmail({ kind: "cafe", email: cafe.email, name: cafe.name, slug: cafe.slug });
    }
    revalidateLocalized("/");
    revalidateLocalized("/cafes");
    revalidateLocalized(`/cafes/${cafe.slug}`);
    revalidateLocalized("/map");
    revalidateLocalized("/admin/cafes");
    revalidateLocalized(`/admin/cafes/${cafeId}`);
    revalidateLocalized("/admin");
    return { success: true, data: undefined };
  } catch (error) {
    console.error("[verifyCafe]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function rejectCafe(cafeId: string, reason: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const cafe = await db.cafe.update({
      where: { id: cafeId },
      data: { status: "REJECTED", rejectedAt: new Date(), rejectedReason: reason },
      select: { slug: true, name: true, email: true },
    });
    if (cafe.email) {
      await sendListingRejectedEmail({ kind: "cafe", email: cafe.email, name: cafe.name, reason });
    }
    revalidateLocalized("/");
    revalidateLocalized("/map");
    revalidateLocalized("/cafes");
    revalidateLocalized(`/cafes/${cafe.slug}`);
    revalidateLocalized("/admin/cafes");
    revalidateLocalized(`/admin/cafes/${cafeId}`);
    revalidateLocalized("/admin");
    return { success: true, data: undefined };
  } catch (error) {
    console.error("[rejectCafe]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function adminUpdateCafe(
  cafeId: string,
  data: {
    name?: string;
    city?: string;
    country?: string;
    countryCode?: string;
    description?: string | null;
    address?: string | null;
    postalCode?: string | null;
    website?: string | null;
    email?: string | null;
    instagram?: string | null;
    phone?: string | null;
    priceRange?: string | null;
    seatingCapacity?: number | null;
    openingHours?: import("@prisma/client").Prisma.InputJsonValue | null;
    services?: string[];
    serving?: string[];
    logoUrl?: string | null;
    coverImageUrl?: string | null;
    sourceUrl?: string | null;
    featured?: boolean;
    ownerId?: string | null;
    lat?: number | null;
    lng?: number | null;
  },
): Promise<ActionResult<{ slug: string }>> {
  try {
    await requireAdmin();
    const { ownerId, openingHours, ...rest } = data;
    // ownerId is a nullable FK — use relation syntax to satisfy Prisma's union type
    const ownerUpdate =
      ownerId !== undefined
        ? { owner: ownerId ? { connect: { id: ownerId } } : { disconnect: true } }
        : {}
    // openingHours is Json? — null must be passed as Prisma.JsonNull
    const hoursUpdate =
      openingHours !== undefined
        ? { openingHours: openingHours === null ? Prisma.JsonNull : openingHours }
        : {}
    const cafe = await db.cafe.update({
      where: { id: cafeId },
      data: {
        ...normalizeLocationPatch(rest),
        ...ownerUpdate,
        ...hoursUpdate,
      },
      select: { slug: true },
    });
    revalidateLocalized("/admin/cafes");
    revalidateLocalized(`/admin/cafes/${cafeId}`);
    revalidateLocalized(`/cafes/${cafe.slug}`);
    revalidateLocalized("/cafes");
    revalidateLocalized("/map");
    return { success: true, data: { slug: cafe.slug } };
  } catch (error) {
    console.error("[adminUpdateCafe]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function updateCafeProfile(
  cafeId: string,
  formData: FormData,
): Promise<ActionResult<{ slug: string }>> {
  try {
    await requireCafeOwner(cafeId);

    const raw = {
      description: formData.get("description"),
      address: formData.get("address") || undefined,
      lat: formData.get("lat") || undefined,
      lng: formData.get("lng") || undefined,
      website: formData.get("website"),
      email: formData.get("email"),
      instagram: formData.get("instagram"),
      phone: formData.get("phone"),
      openingHours: formData.get("openingHours") || undefined,
    };

    const parsed = UpdateCafeSchema.safeParse(raw);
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

    // Absent field = the form did not include hours/services, so keep what is stored.
    const openingHours = parsePostedHours(data.openingHours);
    const services = formData.has("services")
      ? normalizeAmenities(formData.getAll("services").flatMap((s) => String(s).split(",")))
      : undefined;

    const cafe = await db.cafe.update({
      where: { id: cafeId },
      data: {
        description: data.description || null,
        address: data.address || null,
        lat: typeof data.lat === "number" ? data.lat : null,
        lng: typeof data.lng === "number" ? data.lng : null,
        website: data.website || null,
        email: data.email || null,
        instagram: data.instagram || null,
        phone: data.phone || null,
        openingHours,
        services,
      },
      select: { slug: true },
    });

    revalidateLocalized(`/cafes/${cafe.slug}`);
    revalidateLocalized("/cafes");
    revalidateLocalized("/map");
    revalidateLocalized("/dashboard/cafe");

    return { success: true, data: { slug: cafe.slug } };
  } catch (error) {
    console.error("[updateCafeProfile]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function updateCafeCoverImage(cafeId: string, coverImageUrl: string): Promise<ActionResult> {
  try {
    await requireCafeOwner(cafeId);
    // Only our own upload host: next/image rejects other hosts and would break every page with the card.
    if (!/^https:\/\/(utfs\.io|[a-z0-9-]+\.ufs\.sh)\//i.test(coverImageUrl)) {
      return { success: false, error: "Invalid image URL" };
    }

    const cafe = await db.cafe.update({
      where: { id: cafeId },
      data: { coverImageUrl },
      select: { slug: true },
    });

    revalidateLocalized(`/cafes/${cafe.slug}`);
    revalidateLocalized("/cafes");
    revalidateLocalized("/dashboard/cafe");
    revalidateLocalized("/map");
    revalidateLocalized("/");
    return { success: true, data: undefined };
  } catch (error) {
    console.error("[updateCafeCoverImage]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}
