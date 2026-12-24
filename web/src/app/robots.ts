import type { MetadataRoute } from "next";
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
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
