import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { AccountAreaProvider } from "@/components/shared/AuthProvider";
import { Footer } from "@/components/shared/Footer";
import { Header } from "@/components/shared/Header";
import { DEMO_MODE } from "@/lib/demo";
import { requireDashboardUser } from "@/lib/dashboard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard" });
  return { title: t("title"), robots: { index: false } };
}

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireDashboardUser(locale);
  const t = await getTranslations({ locale, namespace: "demo" });

  return (
    <AccountAreaProvider locale={locale}>
      <Header />
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-10 md:py-14">
        <DashboardNav />
        {DEMO_MODE && <p className="mb-8 rounded-2xl bg-surface-container px-5 py-4 text-sm text-on-surface-variant">{t("dashboardNote")}</p>}
        {children}
      </main>
      <Footer />
    </AccountAreaProvider>
  );
}
