import { useTranslations } from "next-intl";

export function StarRating({ rating }: { rating: number }) {
  const t = useTranslations("profiles");
  return (
    <div className="flex gap-0.5" role="img" aria-label={t("ratingSummary", { rating: String(rating) })}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={
            star <= rating ? "text-amber-500" : "text-on-surface-variant/20"
          }
        >
          ★
        </span>
      ))}
    </div>
  );
}
