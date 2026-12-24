"use client";

import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { DEMO_MODE } from "@/lib/demo";

export function Footer() {
  const t = useTranslations("footer");
  const tDemo = useTranslations("demo");

  return (
    <footer className="bg-footer-bg w-full pt-16 pb-6 text-inverse-on-surface/75 text-sm mt-auto overflow-hidden">
      <div className="px-8 max-w-7xl mx-auto mb-14">
        <p className="font-headline text-[clamp(3.5rem,13vw,11rem)] leading-[0.85] tracking-[-0.06em] text-[#f5efe6]" aria-hidden>
          Bean Map<span className="text-[#e0662f]">.</span>
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 px-8 max-w-7xl mx-auto mb-8">
        <div className="md:col-span-1">
          <div className="mb-2">
            <Image
              src="/brand/beanmap-logo.png"
              alt="Bean Map"
              width={102}
              height={40}
              className="h-9 w-auto brightness-0 invert"
            />
          </div>
          <p className="leading-relaxed text-[0.9375rem] max-w-[32ch]">{t("tagline")}</p>
        </div>

        <div>
          <h4 className="label-mono text-[#f2a77d] mb-4">
            {t("exploreTitle")}
          </h4>
          <ul className="space-y-4">
            <li>
              <Link className="text-inverse-on-surface/75 hover:text-inverse-primary transition-colors hover:translate-x-1 inline-block" href="/roasters">
                {t("browseRoasters")}
              </Link>
            </li>
            <li>
              <Link className="text-inverse-on-surface/75 hover:text-inverse-primary transition-colors hover:translate-x-1 inline-block" href="/cafes">
                {t("browseCafes")}
              </Link>
            </li>
            <li>
              <Link className="text-inverse-on-surface/75 hover:text-inverse-primary transition-colors hover:translate-x-1 inline-block" href="/map">
                {t("interactiveMap")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="label-mono text-[#f2a77d] mb-4">
            {t("quickLinksTitle")}
          </h4>
          <ul className="space-y-4">
            {!DEMO_MODE && <li>
              <Link className="text-inverse-on-surface/75 hover:text-inverse-primary transition-colors hover:translate-x-1 inline-block" href="/register">
                {t("registerRoastery")}
              </Link>
            </li>}
            <li>
              <Link className="text-inverse-on-surface/75 hover:text-inverse-primary transition-colors hover:translate-x-1 inline-block" href="/roasters">
                {t("allRoasters")}
              </Link>
            </li>
            <li>
              <Link className="text-inverse-on-surface/75 hover:text-inverse-primary transition-colors hover:translate-x-1 inline-block" href="/cafes">
                {t("allCafes")}
              </Link>
            </li>
            <li>
              <Link className="text-inverse-on-surface/75 hover:text-inverse-primary transition-colors hover:translate-x-1 inline-block" href="/map">
                {t("map")}
              </Link>
            </li>
          </ul>
        </div>

        {DEMO_MODE ? (
          <div>
            <h4 className="label-mono text-[#f2a77d] mb-4">{tDemo("footerTitle")}</h4>
            <p className="mb-4">{tDemo("footerText")}</p>
            <Link className="text-inverse-primary font-semibold hover:text-inverse-on-surface transition-colors" href="/impressum">
              {tDemo("footerLink")}
            </Link>
          </div>
        ) : (
        <div>
          <h4 className="label-mono text-[#f2a77d] mb-4">
            {t("joinUsTitle")}
          </h4>
          <p className="mb-4">{t("roasterCTA")}</p>
          <Link
            className="text-inverse-primary font-semibold hover:text-inverse-on-surface transition-colors flex items-center gap-2"
            href="/register"
          >
            {t("listRoastery")}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </Link>
          <p className="mt-4 mb-2">{t("cafeCTA")}</p>
          <Link
            className="text-inverse-primary font-semibold hover:text-inverse-on-surface transition-colors flex items-center gap-2"
            href="/register/cafe"
          >
            {t("listCafe")}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </Link>
          <div className="mt-6 pt-4 border-t border-white/10 space-y-3">
            <Link
              className="text-sm text-inverse-on-surface/65 hover:text-inverse-on-surface transition-colors block"
              href="/register"
            >
              {t("suggestRoastery")}
            </Link>
            <Link
              className="text-sm text-inverse-on-surface/65 hover:text-inverse-on-surface transition-colors block"
              href="/register/cafe"
            >
              {t("suggestCafe")}
            </Link>
          </div>
        </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-8 pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] font-light" style={{color: "rgba(214,211,209,0.7)"}}>
          &copy; {new Date().getFullYear()} Bean Map. {t("crafted")}
          <span className="ml-2">v{process.env.NEXT_PUBLIC_APP_VERSION}</span>
        </p>
        <nav className="flex gap-4 text-[11px]" style={{color: "rgba(214,211,209,0.75)"}}>
          <Link href="/privacy" className="hover:text-inverse-on-surface transition-colors">{t("privacyPolicy")}</Link>
          <Link href="/terms" className="hover:text-inverse-on-surface transition-colors">{t("termsOfService")}</Link>
          <Link href="/cookies" className="hover:text-inverse-on-surface transition-colors">{t("cookiePolicy")}</Link>
          <Link href="/impressum" className="hover:text-inverse-on-surface transition-colors">{t("impressum")}</Link>
        </nav>
      </div>
    </footer>
  );
}
