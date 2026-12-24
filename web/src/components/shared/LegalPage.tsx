import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LEGAL_UPDATED, legalSections, type LegalPageId } from "@/lib/legal-content";
import { OPERATOR } from "@/lib/operator";
import { buildAlternates, buildOpenGraph, seoKeywords } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

/** Turns the contact address inside a text into a mail link. */
function WithMailLink({ text }: { text: string }) {
  const { email } = OPERATOR;
  if (!email || !text.includes(email)) return text;
  const [before, after] = text.split(email);
  return (
    <>
      {before}
      <a href={`mailto:${email}`} className="text-primary underline underline-offset-4">{email}</a>
      {after}
    </>
  );
}

export async function legalMetadata(page: LegalPageId, { params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal" });
  const title = t(`${page}Title`);
  const description = t(`${page}Desc`);
  return {
    title,
    description,
    keywords: seoKeywords("legal"),
    alternates: buildAlternates(locale, `/${page}`),
    openGraph: buildOpenGraph(title, description),
  };
}

export async function LegalPage({ page, params }: Props & { page: LegalPageId }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "legal" });

  return (
    <article className="max-w-[65ch] leading-relaxed text-on-surface-variant">
      <h1 className="text-[clamp(2.25rem,6vw,3.5rem)] leading-[1] text-on-surface">{t(`${page}Title`)}</h1>
      <p className="mt-4 text-sm">{LEGAL_UPDATED[locale] ?? LEGAL_UPDATED.pl}</p>
      {legalSections(page, locale, OPERATOR).map((section) => (
        <section key={section.title} className="mt-10 space-y-4">
          <h2 className="text-2xl text-on-surface">{section.title}</h2>
          {section.body.map((block, i) =>
            Array.isArray(block) ? (
              <ul key={i} className="list-disc space-y-2 pl-5">
                {block.map((item) => (
                  <li key={item} className="break-words"><WithMailLink text={item} /></li>
                ))}
              </ul>
            ) : (
              <p key={i}><WithMailLink text={block} /></p>
            ),
          )}
        </section>
      ))}
    </article>
  );
}
