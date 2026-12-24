import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DemoClosed } from "@/components/shared/DemoClosed";
import { DEMO_MODE } from "@/lib/demo";
import { buildAlternates, buildOpenGraph, seoKeywords } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "register" });
  const title = t("registerRoastery");
  const description = t("roasterMetaDescription");
  return {
    title,
    description,
    keywords: seoKeywords("register"),
    alternates: buildAlternates(locale, "/register"),
    openGraph: buildOpenGraph(title, description),
  };
}

export default async function RegisterLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  // Covers /register and /register/cafe.
  if (DEMO_MODE) return <DemoClosed locale={locale} />;
  return <>{children}</>;
}
