import { routing } from "@/i18n/routing";

export function getBaseUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "https://beanmap.pl").replace(/\/$/, "");
}

/** Path as visitors see it: no prefix for the default locale ("/cafes", "/en/cafes"). */
export function localePath(locale: string, path = "") {
  const clean = path === "/" ? "" : path;
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  return `${prefix}${clean}` || "/";
}

export function buildCanonical(locale: string, path?: string) {
  const local = localePath(locale, path);
  return local === "/" ? getBaseUrl() : `${getBaseUrl()}${local}`;
}

export function buildLanguages(path?: string): Record<string, string> {
  return {
    ...Object.fromEntries(routing.locales.map((l) => [l, buildCanonical(l, path)])),
    "x-default": buildCanonical(routing.defaultLocale, path),
  };
}

export function buildAlternates(locale: string, path?: string) {
  return { canonical: buildCanonical(locale, path), languages: buildLanguages(path) };
}

export function buildOgImage(
  url: string,
  alt: string,
  width = 1200,
  height = 630
) {
  const imageUrl = url.startsWith("http") ? url : `${getBaseUrl()}${url}`;
  return { url: imageUrl, width, height, alt };
}

export function defaultOgImage() {
  return buildOgImage("/brand/beanmap-logo.png", "Bean Map", 590, 231);
}

export function buildOpenGraph(
  title: string,
  description: string,
  images?: { url: string; width: number; height: number; alt: string }[],
  type: "website" | "article" | "profile" = "website"
) {
  return {
    type,
    siteName: "Bean Map",
    title,
    description,
    // Page-level openGraph replaces the root one, so the default image must be repeated here.
    images: images?.length ? images : [defaultOgImage()],
  };
}

export function buildTwitter(
  title: string,
  description: string,
  image?: { url: string; width: number; height: number; alt: string }
) {
  return {
    card: "summary_large_image" as const,
    site: "@beanmap",
    title,
    description,
    ...(image ? { images: [image] } : {}),
  };
}

export function seoKeywords(page: string): string[] {
  const base = [
    "specialty coffee",
    "coffee roasters",
    "specialty cafes",
    "coffee map",
    "coffee directory",
    "bean map",
  ];
  const pageKeywords: Record<string, string[]> = {
    home: [...base, "coffee discovery", "find roasters", "coffee community"],
    roasters: [
      ...base,
      "coffee roastery directory",
      "specialty coffee roasters",
      "find coffee roasters",
    ],
    cafes: [
      ...base,
      "specialty coffee cafe directory",
      "coffee shops",
      "find coffee cafes",
      "cafe discovery",
    ],
    map: [...base, "coffee map", "interactive coffee map", "coffee roaster map"],
    register: [
      ...base,
      "register roastery",
      "list coffee roastery",
      "add roaster",
    ],
    registerCafe: [
      ...base,
      "register cafe",
      "list coffee cafe",
      "add cafe",
    ],
    legal: [...base, "terms", "privacy", "cookie policy"],
  };
  return pageKeywords[page] || base;
}
