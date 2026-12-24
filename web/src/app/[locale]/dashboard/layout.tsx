import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { Footer } from "@/components/shared/Footer";
import { Header } from "@/components/shared/Header";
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

  return (
    <>
      <Header />
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-10 md:py-14">
        <DashboardNav />
        {children}
      </main>
      <Footer />
    </>
  );
}
