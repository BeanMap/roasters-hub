import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { countryLabel, originLabel } from "@/lib/countries";
import { VerifiedBadge } from "./VerifiedBadge";
import { CertificationBadge } from "./CertificationBadge";
import { ImageWithFallback } from "./ImageWithFallback";
import { cn } from "@/lib/utils";
import { ImagePlaceholder } from "@/components/shared/ImagePlaceholder";

interface RoasterCardProps {
  roaster: {
    name: string;
    slug: string;
    city: string;
    country: string;
    countryCode: string;
    certifications: string[];
    origins: string[];
    status: string;
    featured: boolean;
    description?: string | null;
    coverImageUrl?: string | null;
    images: { url: string; alt: string | null }[];
  };
  className?: string;
}

export function RoasterCard({ roaster, className }: RoasterCardProps) {
  const primaryImage = roaster.images[0];
  const fallbackUrl = primaryImage?.url || roaster.coverImageUrl;
  const fallbackAlt = primaryImage?.alt || `${roaster.name} roastery`;
  const isVerified = roaster.status === "VERIFIED";
  const t = useTranslations("filters");
  const locale = useLocale();

  const origins = roaster.origins.slice(0, 3);

  return (
    <Link
      href={`/roasters/${roaster.slug}`}
      className={cn("group block rounded-2xl focus-visible:outline-offset-4", className)}
    >
      <article className="h-full flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#2a1f19] transition-shadow duration-300 group-hover:shadow-[var(--shadow-card-hover)]">
          {fallbackUrl ? (
            <ImageWithFallback
              src={fallbackUrl}
              alt={fallbackAlt}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <ImagePlaceholder label={roaster.name} />
          )}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />
          <div className="absolute left-3 right-3 bottom-3 flex items-center justify-between gap-2">
            {roaster.featured ? (
              <span className="label-mono whitespace-nowrap truncate rounded-full bg-[#f5efe6] text-[#1f1611] px-2.5 py-1">★ {t("featured")}</span>
            ) : <span />}
            {isVerified && <VerifiedBadge size="sm" className="shadow-sm" />}
          </div>
        </div>

        <div className="pt-4 flex-1 flex flex-col">
          <p className="label-mono text-outline truncate">
            {roaster.city} — {countryLabel(roaster.countryCode, locale, roaster.country)}
          </p>
          <h3 className="mt-1.5 text-[1.375rem] leading-[1.1] text-on-surface group-hover:text-primary transition-colors">
            {roaster.name}
          </h3>
          {roaster.description && (
            <p className="mt-2 text-[0.9375rem] text-on-surface-variant line-clamp-2 leading-relaxed">
              {roaster.description}
            </p>
          )}
          {(origins.length > 0 || roaster.certifications.length > 0) && (
            <div className="mt-auto pt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-outline-variant/70">
              {origins.length > 0 && (
                <span className="label-mono text-on-surface-variant">{origins.map((o) => originLabel(o, locale)).join(" · ")}</span>
              )}
              {roaster.certifications.slice(0, 1).map((cert) => (
                <CertificationBadge key={cert} certification={cert} />
              ))}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
