import Script from "next/script";
import { Bricolage_Grotesque, Instrument_Sans, IBM_Plex_Mono } from "next/font/google";
import { SiteAuthProvider } from "@/components/shared/AuthProvider";
import { BetaBanner } from "@/components/shared/BetaBanner";
import { WebSiteJsonLd } from "@/components/shared/JsonLd";
import { DEMO_MODE } from "@/lib/demo";
import { getBaseUrl, localePath } from "@/lib/seo";
import en from "../../../messages/en.json";
import pl from "../../../messages/pl.json";
import de from "../../../messages/de.json";

// Display: characterful grotesque with optical sizes — confident, editorial.
const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz", "wdth"],
  display: "swap",
});

// Body: crisp, warm humanist sans with full Polish/German diacritics.
const sans = Instrument_Sans({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

// Labels: "coffee bag" metadata — origins, cities, counts, coordinates.
const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const DEMO_MESSAGES: Record<string, { banner: string; more: string }> = { en: en.demo, pl: pl.demo, de: de.demo };

const BETA_MESSAGES: Record<string, { message: string; dismiss: string }> = {
  en: en.beta,
  pl: pl.beta,
  de: de.beta,
};

const DESCRIPTIONS: Record<string, string> = { en: en.home.heroDesc, pl: pl.home.heroDesc, de: de.home.heroDesc };

/**
 * The <html>/<body> document shared by every route.
 *
 * The locale is passed in explicitly instead of read with getLocale(): reading
 * it from the request headers in the root layout opted EVERY page into dynamic
 * rendering and disabled ISR (`export const revalidate`) across the site.
 */
export function AppShell({ locale, children }: { locale: string; children: React.ReactNode }) {
  const beta = BETA_MESSAGES[locale] ?? BETA_MESSAGES.pl;
  const demo = DEMO_MESSAGES[locale] ?? DEMO_MESSAGES.pl;

  return (
    <html
      lang={locale}
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full scroll-smooth`}
    >
      <body className="min-h-full flex flex-col antialiased" suppressHydrationWarning>
        {DEMO_MODE ? (
          <p className="w-full shrink-0 bg-[#1f1611] text-[#f5efe6]/85 border-b border-[#f5efe6]/10 text-xs py-2 px-4 text-center">
            {demo.banner}{" "}
            <a href={localePath(locale, "/terms")} className="whitespace-nowrap text-[#f2a77d] underline underline-offset-2 hover:text-white">
              {demo.more}
            </a>
          </p>
        ) : (
          <BetaBanner message={beta.message} dismissLabel={beta.dismiss} />
        )}
        <WebSiteJsonLd
          name="Bean Map"
          url={getBaseUrl()}
          description={DESCRIPTIONS[locale] ?? pl.home.heroDesc}
        />
        <SiteAuthProvider locale={locale}>{children}</SiteAuthProvider>
        {!DEMO_MODE && process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && (
          <Script
            defer
            data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
            src="https://plausible.io/js/script.js"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
