"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { updateCafeCoverImage, updateCafeProfile } from "@/actions/cafe.actions";
import { deleteRoasterImage, revalidateAfterUpload, updateRoasterProfile } from "@/actions/roaster.actions";
import { DashboardGallery, type GalleryImage } from "@/components/shared/DashboardGallery";
import { DeleteAccountSection } from "@/components/shared/DeleteAccountSection";
import { MarketingConsentToggle } from "@/components/shared/MarketingConsentToggle";
import { CAFE_SERVICES } from "@/constants/cafe-services";
import { amenityKey } from "@/lib/amenities";
import { originLabel } from "@/lib/countries";
import { UploadButton } from "@/lib/uploadthing";
import { useUploadContent } from "@/lib/use-upload-content";
import { CERTIFICATIONS, CERTIFICATION_LABELS, ORIGINS, ROAST_STYLES } from "@/types/certifications";
import { HoursField, LocationFields } from "./ProfileFields";
import { ProfileHeader, type OwnedPlace } from "./ProfileHeader";
import { ServedRoasters, type ServedRoaster } from "./ServedRoasters";
import {
  ChipGroup,
  DetailList,
  NoticeBox,
  Panel,
  Stats,
  TextField,
  primaryButton,
  secondaryButton,
  uploadAppearance,
  type Notice,
} from "./ui";

type Common = {
  id: string;
  name: string;
  slug: string;
  city: string;
  country: string;
  status: string;
  rejectedReason: string | null;
  description: string;
  address: string;
  lat: number | null;
  lng: number | null;
  website: string;
  email: string;
  instagram: string;
  openingHours: unknown;
  cover: { url: string; id: string | null } | null;
};
export type RoasterPlace = Common & {
  kind: "ROASTER";
  shopUrl: string;
  certifications: string[];
  origins: string[];
  roastStyles: string[];
};
export type CafePlace = Common & { kind: "CAFE"; phone: string; services: string[]; roasters: ServedRoaster[] };

const FIELD_KEYS = ["description", "address", "lat", "lng", "website", "shopUrl", "email", "instagram", "phone", "certifications", "roastStyles", "origins", "openingHours", "services"] as const;

export function PlaceDashboard({
  place,
  owned,
  stats,
  gallery,
  marketingConsent,
}: {
  place: RoasterPlace | CafePlace;
  owned: OwnedPlace[];
  stats: { label: "statViews" | "statWebsite" | "statShop" | "statContact"; value: number }[];
  gallery: GalleryImage[];
  marketingConsent: boolean;
}) {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const uploadContent = useUploadContent();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const report = (type: Notice["type"], text: string) => {
    setNotice({ type, text });
    if (type === "success") router.refresh();
  };

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    // Not a form action: React would reset the inputs after a failed save.
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setBusy(true);
    setNotice(null);
    try {
      const result = await (place.kind === "ROASTER" ? updateRoasterProfile : updateCafeProfile)(place.id, formData);
      if (result.success) {
        setEditing(false);
        report("success", t("saved"));
      } else {
        const fields = FIELD_KEYS.filter((k) => result.fieldErrors?.[k]).map((k) => t(k));
        report("error", fields.length ? t("invalidFields", { fields: fields.join(", ") }) : t("error"));
      }
    } catch {
      report("error", t("error"));
    }
    setBusy(false);
  };

  const removeCover = async (imageId: string) => {
    setBusy(true);
    const result = await deleteRoasterImage(place.id, imageId).catch(() => null);
    report(result?.success ? "success" : "error", t(result?.success ? "coverRemoved" : "error"));
    setBusy(false);
  };

  const uploaded = async (url: string | undefined) => {
    const result =
      place.kind === "ROASTER" ? await revalidateAfterUpload(place.id) : url ? await updateCafeCoverImage(place.id, url) : null;
    report(result?.success ? "success" : "error", t(result?.success ? "coverSaved" : "error"));
  };

  return (
    <>
      <ProfileHeader
        place={place}
        owned={owned}
        dashboardPath={place.kind === "ROASTER" ? "/dashboard/roaster" : "/dashboard/cafe"}
        publicPath={`/${place.kind === "ROASTER" ? "roasters" : "cafes"}/${place.slug}`}
      />
      <Stats items={stats.map((s) => ({ label: t(s.label), value: s.value }))} />

      <Panel
        title={t("details")}
        action={
          !editing && (
            <button type="button" onClick={() => setEditing(true)} className={secondaryButton}>
              {t("edit")}
            </button>
          )
        }
      >
        {editing ? (
          <form onSubmit={save} noValidate className="space-y-7">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">{t("description")}</span>
              <textarea name="description" rows={5} defaultValue={place.description} className="input-field" />
            </label>
            <LocationFields place={place} />
            <div className="grid gap-5 md:grid-cols-2">
              <TextField name="website" label={t("website")} defaultValue={place.website} />
              {place.kind === "ROASTER" && <TextField name="shopUrl" label={t("shopUrl")} defaultValue={place.shopUrl} />}
              <TextField name="email" type="email" label={t("email")} defaultValue={place.email} />
              <TextField name="instagram" label={t("instagram")} defaultValue={place.instagram} />
              {place.kind === "CAFE" && <TextField name="phone" type="tel" label={t("phone")} defaultValue={place.phone} />}
            </div>
            <Choices place={place} />
            <HoursField stored={place.openingHours} />
            <div aria-live="polite">{notice?.type === "error" && <p className="text-sm font-medium text-error">{notice.text}</p>}</div>
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={busy} className={primaryButton}>
                {t(busy ? "saving" : "save")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setNotice(null);
                }}
                className={secondaryButton}
              >
                {t("cancel")}
              </button>
            </div>
          </form>
        ) : (
          <>
            <NoticeBox notice={notice} />
            <Summary place={place} />
          </>
        )}
      </Panel>

      <Panel title={t("coverTitle")}>
        {place.cover && (
          <div className="relative mb-5 aspect-[2/1] overflow-hidden rounded-xl md:aspect-[3/1]">
            <Image src={place.cover.url} alt={place.name} fill sizes="(max-width: 1024px) 100vw, 960px" className="object-cover" />
          </div>
        )}
        <p className="mb-4 text-sm text-on-surface-variant">{t(place.cover ? "coverReplace" : "coverUpload")}</p>
        <div className="flex flex-wrap items-start gap-3">
          <UploadButton
            content={uploadContent}
            endpoint={place.kind === "ROASTER" ? "roasterImage" : "cafeImage"}
            headers={{ [place.kind === "ROASTER" ? "x-roaster-id" : "x-cafe-id"]: place.id }}
            onClientUploadComplete={(res) => void uploaded(res?.[0]?.ufsUrl)}
            onUploadError={() => report("error", t("error"))}
            appearance={uploadAppearance}
          />
          {place.kind === "ROASTER" && place.cover?.id && (
            <button type="button" disabled={busy} onClick={() => void removeCover(place.cover!.id!)} className={secondaryButton}>
              {t(busy ? "removing" : "remove")}
            </button>
          )}
        </div>
      </Panel>

      <DashboardGallery images={gallery} entityType={place.kind} entityId={place.id} maxImages={3} />
      {place.kind === "CAFE" && <ServedRoasters cafe={place} initial={place.roasters} />}
      <MarketingConsentToggle initial={marketingConsent} />
      <DeleteAccountSection />
    </>
  );
}

function Choices({ place }: { place: RoasterPlace | CafePlace }) {
  const t = useTranslations("dashboard");
  const tf = useTranslations("filters");
  const locale = useLocale();

  if (place.kind === "CAFE") {
    // Free-text amenities have no checkbox; send them back so saving does not drop them.
    const unknown = place.services.filter((s) => !amenityKey(s));
    return (
      <>
        <input type="hidden" name="services" value="" />
        {unknown.map((s) => <input key={s} type="hidden" name="services" value={s} />)}
        <ChipGroup
          legend={t("services")}
          name="services"
          options={CAFE_SERVICES.map(({ value }) => ({ value, label: tf(`amenity.${value}`) }))}
          selected={place.services.flatMap((s) => amenityKey(s) ?? [])}
        />
      </>
    );
  }
  const origins = [...new Set<string>([...ORIGINS, ...place.origins])];
  return (
    <>
      <ChipGroup legend={t("roastStyles")} name="roastStyles" selected={place.roastStyles}
        options={ROAST_STYLES.map((s) => ({ value: s, label: tf(`style.${s}`) }))} />
      <ChipGroup legend={t("origins")} name="origins" selected={place.origins}
        options={origins.map((o) => ({ value: o, label: originLabel(o, locale) }))} />
      <ChipGroup legend={t("certifications")} name="certifications" selected={place.certifications}
        options={CERTIFICATIONS.map((c) => ({ value: c, label: CERTIFICATION_LABELS[c] }))} />
    </>
  );
}

function Summary({ place }: { place: RoasterPlace | CafePlace }) {
  const t = useTranslations("dashboard");
  const tf = useTranslations("filters");
  const locale = useLocale();
  const items = [
    { label: t("description"), value: place.description },
    { label: t("address"), value: place.address },
    { label: t("website"), value: place.website },
    ...(place.kind === "ROASTER" ? [{ label: t("shopUrl"), value: place.shopUrl }] : [{ label: t("phone"), value: place.phone }]),
    { label: t("email"), value: place.email },
    { label: t("instagram"), value: place.instagram && `@${place.instagram.replace(/^@/, "")}` },
    ...(place.kind === "ROASTER"
      ? [
          { label: t("roastStyles"), value: ROAST_STYLES.filter((s) => place.roastStyles.includes(s)).map((s) => tf(`style.${s}`)).join(", ") },
          { label: t("origins"), value: place.origins.map((o) => originLabel(o, locale)).join(", ") },
        ]
      : [
          {
            label: t("services"),
            value: place.services
              .map((s) => {
                const key = amenityKey(s);
                return key ? tf(`amenity.${key}`) : s;
              })
              .join(", "),
          },
        ]),
  ];
  return <DetailList items={items} empty={t("empty")} />;
}
