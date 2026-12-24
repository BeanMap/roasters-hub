import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DEMO_MODE } from "@/lib/demo";
import { DemoClosed } from "@/components/shared/DemoClosed";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { localePath } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("signUpTitle"), robots: { index: false } };
}

export default async function SignUpPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "auth" });

  if (DEMO_MODE) return <DemoClosed locale={locale} />;

  return (
    <>
      <Header />
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-16 grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95] tracking-[-0.04em]">{t("signUpTitle")}</h1>
          <p className="mt-5 text-lg leading-relaxed text-on-surface-variant max-w-[42ch]">{t("intro")}</p>
        </div>
        <div className="flex justify-center lg:justify-end">
          <SignUp
            routing="path"
            path={localePath(locale, "/sign-up")}
            signInUrl={localePath(locale, "/sign-in")}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
