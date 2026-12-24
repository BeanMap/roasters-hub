import { useLocale, useTranslations } from "next-intl";
import { StarRating } from "@/components/shared/StarRating";

type Review = {
  id: string;
  authorName: string;
  rating: number;
  comment: string | null;
  createdAt: Date | string;
};

export function ReviewList({
  reviews,
  averageRating,
}: {
  reviews: Review[];
  averageRating: number | null;
}) {
  const t = useTranslations("profiles");
  const locale = useLocale();

  if (reviews.length === 0) {
    return (
      <p className="text-on-surface-variant/60 text-sm">
        {t("noReviews")}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {averageRating !== null && (
        <div className="flex items-center gap-3 mb-2">
          <StarRating rating={Math.round(averageRating)} />
          <span className="text-sm text-on-surface-variant/70">
            {t("ratingSummary", { rating: averageRating.toFixed(1) })} · {t("reviewCount", { count: reviews.length })}
          </span>
        </div>
      )}

      {reviews.map((review) => {
        const date =
          typeof review.createdAt === "string"
            ? new Date(review.createdAt)
            : review.createdAt;
        return (
          <div
            key={review.id}
            className="border-b border-outline-variant/10 pb-5 last:border-0"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium text-sm">{review.authorName}</span>
              <time
                className="text-xs text-on-surface-variant/50"
                dateTime={date.toISOString()}
              >
                {date.toLocaleDateString(locale, {
                  // Same text on the server and in the browser.
                  timeZone: "Europe/Warsaw",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </time>
            </div>
            <StarRating rating={review.rating} />
            {review.comment && (
              <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                {review.comment}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
