import type { MetadataRoute } from "next";
import { DEMO_MODE } from "@/lib/demo";
import { getBaseUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();
  const localized = ["/admin", "/dashboard", "/password"].flatMap((path) =>
    ["", "/en", "/de"].map((prefix) => `${prefix}${path}`),
  );
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [...localized, "/sign-in", "/sign-up", "/api/"],
    },
    // Demo pages stay crawlable so that search engines can see their "noindex".
    ...(DEMO_MODE ? {} : { sitemap: `${baseUrl}/sitemap.xml` }),
  };
}
