"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const TABS = [
  { href: "/dashboard/saved", label: "tabSaved" },
  { href: "/dashboard/my-photos", label: "tabPhotos" },
  { href: "/dashboard/roaster", label: "tabRoaster" },
  { href: "/dashboard/cafe", label: "tabCafe" },
] as const;

export function DashboardNav() {
  const t = useTranslations("dashboard");
  const pathname = usePathname();
  return (
    <nav aria-label={t("title")} className="mb-10 flex gap-6 overflow-x-auto border-b border-outline-variant">
      {TABS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 pt-1 font-semibold transition-colors ${
              active ? "border-primary text-on-surface" : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}
