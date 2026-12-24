"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Suspense, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { CoffeeBean } from "@/components/icons/CoffeeBean";
import { CoffeeCup } from "@/components/icons/CoffeeCup";
import { localePath } from "@/lib/seo";
import { DEMO_MODE } from "@/lib/demo";
import { useHasAccountUi } from "./AccountUi";
import { AddPlaceDropdown } from "./AddPlaceDropdown";
import { LocaleSwitcher } from "./LocaleSwitcher";

function HeaderSearch({ pathname }: { pathname: string }) {
  const t = useTranslations("nav");
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentQ = searchParams.get("q") || "";
  const inputRef = useRef<HTMLInputElement>(null);
  const [entityType, setEntityType] = useState<"roasters" | "cafes">(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("beanmap_entity_type") : null;
    if (stored === "roasters" || stored === "cafes") return stored;
    if (pathname.startsWith("/roasters") || pathname.startsWith("/register")) return "roasters";
    return "cafes";
  });

  const handleToggle = (type: "roasters" | "cafes") => {
    setEntityType(type);
    localStorage.setItem("beanmap_entity_type", type);
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const val = (e.target as HTMLInputElement).value.trim();
      const base = entityType === "cafes" ? "/cafes" : "/roasters";
      router.push(val ? `${base}?q=${encodeURIComponent(val)}` : base);
    }
  };

  const handleSearchClick = () => {
    const input = inputRef.current;
    if (input) {
      const val = input.value.trim();
      const base = entityType === "cafes" ? "/cafes" : "/roasters";
      router.push(val ? `${base}?q=${encodeURIComponent(val)}` : base);
    }
  };

  return (
    <div className="hidden xl:flex items-center bg-surface-container-low rounded-lg overflow-hidden h-[42px] border-[1.5px] border-transparent focus-within:border-outline-variant/50 transition-colors">
      <button
        onClick={() => handleToggle("roasters")}
        className={`h-full px-3 flex items-center transition-colors ${
          entityType === "roasters"
            ? "bg-primary text-on-primary"
            : "text-outline hover:bg-surface-container-high"
        }`}
        aria-label={t("searchRoastersLabel")}
        title={t("searchRoastersLabel")}
        aria-pressed={entityType === "roasters"}
      >
        <CoffeeBean className="w-[17px] h-[17px]" />
      </button>
      <div className="w-px h-[55%] bg-outline-variant/30" />
      <button
        onClick={() => handleToggle("cafes")}
        className={`h-full px-3 flex items-center transition-colors ${
          entityType === "cafes"
            ? "bg-secondary text-on-secondary"
            : "text-outline hover:bg-surface-container-high"
        }`}
        aria-label={t("searchCafesLabel")}
        title={t("searchCafesLabel")}
        aria-pressed={entityType === "cafes"}
      >
        <CoffeeCup className="w-[17px] h-[17px]" />
      </button>
      <div className="flex items-center px-3 gap-2 flex-1">
        <svg aria-hidden="true" className="w-[14px] h-[14px] text-on-surface-variant/60 shrink-0 cursor-pointer hover:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" onClick={handleSearchClick}>
          <circle cx="11" cy="11" r="8" strokeWidth={2} strokeLinecap="round" />
          <path d="m21 21-4.35-4.35" strokeWidth={2} strokeLinecap="round" />
        </svg>
        <input
          key={currentQ}
          ref={inputRef}
          aria-label={entityType === "cafes" ? t("searchCafesLabel") : t("searchRoastersLabel")}
          className="bg-transparent border-none focus:ring-0 focus:outline-none text-sm w-56 placeholder:text-on-surface-variant/40"
          placeholder={entityType === "cafes" ? t("searchCafesPlaceholder") : t("searchRoastersPlaceholder")}
          type="text"
          defaultValue={currentQ}
          onKeyDown={handleSearch}
        />
      </div>
    </div>
  );
}

const ACCOUNT_LINKS = [
  { href: "/dashboard", label: "dashboard", icon: "M4 5h7v7H4zM13 5h7v4h-7zM13 11h7v8h-7zM4 14h7v5H4z" },
  { href: "/dashboard/saved", label: "saved", icon: "M6 4h12v16l-6-4-6 4z" },
  { href: "/dashboard/my-photos", label: "myPhotos", icon: "M4 6h16v12H4zM4 15l4-4 4 4 3-3 5 5" },
] as const;

function AccountButton() {
  const t = useTranslations("nav");
  const locale = useLocale();
  return (
    <UserButton appearance={{ elements: { avatarBox: "w-8 h-8" } }}>
      <UserButton.MenuItems>
        {ACCOUNT_LINKS.map(({ href, label, icon }) => (
          <UserButton.Link
            key={href}
            label={t(label)}
            href={localePath(locale, href)}
            labelIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" viewBox="0 0 24 24">
                <path d={icon} />
              </svg>
            }
          />
        ))}
      </UserButton.MenuItems>
    </UserButton>
  );
}

export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const hasAccountUi = useHasAccountUi();

  const navLinks = [
    { href: "/roasters", label: t("browseRoasters"), short: t("roasters") },
    { href: "/cafes", label: t("browseCafes"), short: t("cafes") },
    { href: "/map", label: t("map"), short: t("map") },
  ];

  return (
    <header className="sticky top-0 z-[1000] glass-nav border-b border-outline-variant/60">
      <div className="flex justify-between items-center w-full px-6 max-w-7xl mx-auto h-16">
        <div className="flex items-center gap-6 min-w-0">
          <Link href="/" aria-label={t("homeLabel")} className="flex items-center shrink-0">
            <Image
              src="/brand/beanmap-logo.png"
              alt="Bean Map"
              width={102}
              height={40}
              priority
              className="h-10 w-auto"
            />
          </Link>
          <nav className="hidden min-[900px]:flex items-center gap-1 whitespace-nowrap" aria-label={t("mainNavigation")}>
            {navLinks.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={
                    isActive
                      ? "rounded-full bg-on-surface text-surface px-3.5 py-1.5 text-[0.9375rem] font-semibold"
                      : "rounded-full px-3.5 py-1.5 text-[0.9375rem] font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                  }
                >
                  {link.short}
                </Link>
              );
            })}
            {!DEMO_MODE && <AddPlaceDropdown />}
          </nav>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <Suspense fallback={
            <div className="hidden xl:flex items-center bg-surface-container-low rounded-lg overflow-hidden h-[42px] w-80" />
          }>
            <HeaderSearch pathname={pathname} />
          </Suspense>

          <div className="hidden min-[900px]:flex items-center gap-3 whitespace-nowrap">
            <LocaleSwitcher />
            {hasAccountUi && <>
            <div className="w-px h-5 bg-outline-variant/30" />
            <SignedOut>
              <SignInButton mode="modal">
                <button className="text-sm text-on-surface-variant hover:text-primary transition-colors font-medium">
                  {t("signIn")}
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <AccountButton />
            </SignedIn>
            </>}
          </div>

          <button
            className="min-[900px]:hidden text-on-surface-variant"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={mobileOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="min-[900px]:hidden border-t border-surface-container-high/50 bg-surface px-6 py-4 space-y-3" aria-label={t("mainNavigation")}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block text-on-surface-variant hover:text-primary transition-colors py-2 text-base font-bold"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          {hasAccountUi && <div className="pt-2 border-t border-surface-container-high/30 space-y-1">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="block text-on-surface-variant hover:text-primary transition-colors py-2 text-base font-bold w-full text-left">
                  {t("signIn")}
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <div className="py-2"><AccountButton /></div>
              {ACCOUNT_LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="block text-on-surface-variant hover:text-primary transition-colors py-2 text-base font-bold"
                  onClick={() => setMobileOpen(false)}
                >
                  {t(label)}
                </Link>
              ))}
            </SignedIn>
          </div>}
          <div className="pt-2 border-t border-surface-container-high/30">
            <LocaleSwitcher />
          </div>
          {!DEMO_MODE && <div className="pt-2 border-t border-surface-container-high/30 space-y-1">
            <Link
              href="/register"
              className="block text-on-surface-variant hover:text-primary transition-colors py-2 text-base font-bold"
              onClick={() => setMobileOpen(false)}
            >
              {t("registerRoastery")}
            </Link>
            <Link
              href="/register/cafe"
              className="block text-on-surface-variant hover:text-primary transition-colors py-2 text-base font-bold"
              onClick={() => setMobileOpen(false)}
            >
              {t("registerCafe")}
            </Link>
            <Link
              href="/suggest/roastery"
              className="block text-on-surface-variant hover:text-primary transition-colors py-2 text-base font-bold"
              onClick={() => setMobileOpen(false)}
            >
              {t("suggestRoastery")}
            </Link>
            <Link
              href="/suggest/cafe"
              className="block text-on-surface-variant hover:text-primary transition-colors py-2 text-base font-bold"
              onClick={() => setMobileOpen(false)}
            >
              {t("suggestCafe")}
            </Link>
          </div>}
        </nav>
      )}
    </header>
  );
}
