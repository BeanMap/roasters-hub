import { useTranslations } from "next-intl";
import { isIllustrative } from "@/lib/photos";
import { cn } from "@/lib/utils";

/** "Illustrative photo" tag for pictures that may not show the actual place. */
export function PhotoLabel({ url, className }: { url: string | null | undefined; className?: string }) {
  const t = useTranslations("demo");
  if (!isIllustrative(url)) return null;
  return (
    <span className={cn("whitespace-nowrap rounded-full bg-black/60 px-2 py-1 text-[11px] leading-none text-white", className)}>
      {t("photo")}
    </span>
  );
}
