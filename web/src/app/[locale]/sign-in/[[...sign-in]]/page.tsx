import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AccountAreaProvider } from "@/components/shared/AuthProvider";
import { DEMO_MODE } from "@/lib/demo";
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
  const tDemo = await getTranslations({ locale, namespace: "demo" });

  return (
    <AccountAreaProvider locale={locale}>
      <Header />
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-16 grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95] tracking-[-0.04em]">{t("signInTitle")}</h1>
          <p className="mt-5 text-lg leading-relaxed text-on-surface-variant max-w-[42ch]">{DEMO_MODE ? tDemo("signInNote") : t("intro")}</p>
        </div>
        <div className="flex justify-center lg:justify-end">
          <SignIn
            routing="path"
            // Demo: signing in with an unknown Google account must not create one.
            transferable={!DEMO_MODE}
            path={localePath(locale, "/sign-in")}
            signUpUrl={localePath(locale, "/sign-up")}
            appearance={DEMO_MODE ? { elements: { footerAction: { display: "none" } } } : undefined}
          />
        </div>
      </main>
      <Footer />
    </AccountAreaProvider>
  );
}
