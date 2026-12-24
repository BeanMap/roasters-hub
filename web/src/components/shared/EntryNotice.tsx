import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { DEMO_MODE } from "@/lib/demo";

/** Says where a profile's data comes from when its owner has not confirmed it. */
export function EntryNotice() {
  const t = useTranslations("demo");
  return (
    <aside className="rounded-2xl border border-outline-variant bg-surface-container-low px-5 py-4 text-sm leading-relaxed text-on-surface-variant">
      {DEMO_MODE && <p className="font-semibold text-on-surface">{t("entryTitle")}</p>}
      <p>{t(DEMO_MODE ? "entryText" : "unconfirmed")}</p>
      <Link href="/impressum" className="mt-1 inline-block font-semibold text-primary hover:underline underline-offset-4">
        {t("entryLink")}
      </Link>
    </aside>
  );
}
