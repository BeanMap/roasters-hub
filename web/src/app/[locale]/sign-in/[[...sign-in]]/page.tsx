import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { localePath } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("signInTitle"), robots: { index: false } };
}

export default async function SignInPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "auth" });

  return (
    <>
      <Header />
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-16 grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95] tracking-[-0.04em]">{t("signInTitle")}</h1>
          <p className="mt-5 text-lg leading-relaxed text-on-surface-variant max-w-[42ch]">{t("intro")}</p>
        </div>
        <div className="flex justify-center lg:justify-end">
          <SignIn
            routing="path"
            path={localePath(locale, "/sign-in")}
            signUpUrl={localePath(locale, "/sign-up")}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
