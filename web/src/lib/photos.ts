import { DEMO_MODE } from "@/lib/demo";

const host = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
};

/** Photos taken from another directory are not shown in the demo: we have no licence for them. */
export function publicPhoto(url: string | null | undefined): string | null {
  if (!url) return null;
  if (DEMO_MODE && /(^|\.)europeancoffeetrip\.com$/.test(host(url))) return null;
  return url;
}

/** Stock photos do not show the actual place, so they must be labelled. In the demo every photo is. */
export function isIllustrative(url: string | null | undefined): boolean {
  if (!url) return false;
  return DEMO_MODE || host(url) === "images.unsplash.com";
}
