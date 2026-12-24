import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { StatusPill } from "./ui";

export type OwnedPlace = { id: string; name: string };

/** Name, status and public link; a switcher when someone owns more than one place. */
export function ProfileHeader({
  place,
  owned,
  dashboardPath,
  publicPath,
}: {
  place: { id: string; name: string; city: string; country: string; status: string; rejectedReason: string | null };
  owned: OwnedPlace[];
  dashboardPath: "/dashboard/roaster" | "/dashboard/cafe";
  publicPath: string;
}) {
  const t = useTranslations("dashboard");
  return (
    <>
      {owned.length > 1 && (
        <nav aria-label={t("yourPlaces")} className="mb-8 flex flex-wrap gap-2">
          {owned.map((p) => (
            <Link
              key={p.id}
              href={`${dashboardPath}?id=${p.id}`}
              aria-current={p.id === place.id ? "page" : undefined}
              className={`rounded-full border px-4 py-1.5 text-sm ${
                p.id === place.id
                  ? "border-on-surface bg-on-surface text-surface"
                  : "border-outline-variant text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {p.name}
            </Link>
          ))}
        </nav>
      )}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-none tracking-[-0.04em]">{place.name}</h1>
          <p className="mt-4 flex flex-wrap items-center gap-3 text-on-surface-variant">
            <StatusPill status={place.status} label={t(`status.${place.status}` as "status.PENDING")} />
            {place.city}, {place.country}
          </p>
        </div>
        {place.status === "VERIFIED" && (
          <Link href={publicPath} className="font-semibold text-primary hover:underline underline-offset-4">
            {t("viewPublic")}
          </Link>
        )}
      </div>
      {place.status === "PENDING" && (
        <p className="mb-8 rounded-xl bg-warning-soft p-4 text-sm text-warning">{t("pendingNote")}</p>
      )}
      {place.status === "REJECTED" && (
        <p className="mb-8 rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {t("rejectedNote", { reason: place.rejectedReason || "–" })}
        </p>
      )}
    </>
  );
}
