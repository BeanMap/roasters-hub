import { revalidatePath, revalidateTag } from "next/cache";
import { routing } from "@/i18n/routing";

/**
 * revalidatePath() for a page under app/[locale].
 *
 * Pages are cached under their internal path ("/pl/cafes/x"), not under the
 * URL visitors see ("/cafes/x"), so revalidatePath("/cafes/x") silently does
 * nothing. Pass the path without a locale; every language version is refreshed.
 */
export function revalidateLocalized(path: string): void {
  for (const locale of routing.locales) {
    revalidatePath(path === "/" ? `/${locale}` : `/${locale}${path}`);
  }
  // A catalog change also affects its country/city pages, cached location counts and the sitemap.
  if (path === "/roasters" || path === "/cafes") {
    revalidatePath(`/[locale]${path}/country/[country]`, "page");
    if (path === "/cafes") revalidatePath("/[locale]/cafes/country/[country]/city/[city]", "page");
    revalidateTag(path.slice(1), { expire: 0 });
    revalidatePath("/sitemap.xml");
  }
}
