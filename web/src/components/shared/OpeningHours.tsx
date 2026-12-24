import { useTranslations } from "next-intl";
import type { OpeningHoursView } from "@/lib/opening-hours";

/** Opening hours table for public profiles. */
export function OpeningHours({ view }: { view: OpeningHoursView }) {
  const t = useTranslations("hours");

  if (view.kind === "text") {
    return (
      <div className="text-on-surface-variant space-y-1">
        {view.lines.map((line) => <p key={line}>{line}</p>)}
      </div>
    );
  }

  return (
    <dl className="max-w-sm divide-y divide-outline-variant/60 border-y border-outline-variant/60">
      {view.days.map(({ day, hours }) => (
        <div key={day} className="flex justify-between gap-6 py-2.5">
          <dt className="text-on-surface-variant">{t(day)}</dt>
          <dd className={hours ? "font-medium tabular-nums" : "text-outline"}>{hours ?? t("closed")}</dd>
        </div>
      ))}
    </dl>
  );
}
