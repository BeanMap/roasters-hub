import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildAlternates, buildOpenGraph, seoKeywords } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "register" });
  const title = t("registerCafe");
  const description = t("cafeMetaDescription");
  return {
    // The parent layout sets its own title, so the site-wide "%s | Bean Map" template stops there.
    title: { absolute: `${title} | Bean Map` },
    description,
    keywords: seoKeywords("registerCafe"),
    alternates: buildAlternates(locale, "/register/cafe"),
    openGraph: buildOpenGraph(title, description),
  };
}

export default function RegisterCafeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
