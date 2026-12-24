import { defineRouting } from "next-intl/routing";

/**
 * One locale scheme for every host: Polish without a prefix, /en and /de with one.
 *
 * There used to be a per-domain setup (beanmap.cafe, beanmap.de …). Those
 * domains are not live, so German visitors of beanmap.pl were redirected to a
 * dead host, and pages rendered once (ISR) could not know which domain — and so
 * which prefix — they would be served from. Point extra domains at this
 * scheme with a redirect (beanmap.de → beanmap.pl/de).
 */
export const routing = defineRouting({
  locales: ["pl", "en", "de"],
  defaultLocale: "pl",
  localePrefix: "as-needed",
  // hreflang comes from page metadata (lib/seo.ts); a second set of Link headers would conflict.
  alternateLinks: false,
});
