import { getTranslations } from "next-intl/server";
import { Footer } from "@/components/shared/Footer";
import { Header } from "@/components/shared/Header";
import { Link } from "@/i18n/navigation";

/** Shown instead of registration and sign-up while the demo is on. */
export async function DemoClosed({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "demo" });
  return (
    <>
      <Header />
      <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-20">
        <h1 className="text-[clamp(2.25rem,6vw,4rem)] leading-[0.95] tracking-[-0.04em]">{t("closedTitle")}</h1>
        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-on-surface-variant">{t("closedText")}</p>
        <Link href="/roasters" className="mt-8 inline-block rounded-full bg-primary px-6 py-3.5 font-semibold text-on-primary hover:bg-accent-hover transition-colors">
          {t("closedCta")}
        </Link>
      </main>
      <Footer />
    </>
  );
}
