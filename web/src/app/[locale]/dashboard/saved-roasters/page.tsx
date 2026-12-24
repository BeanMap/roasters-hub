import { permanentRedirect } from "next/navigation";
import { localePath } from "@/lib/seo";

/** Old address, kept for bookmarks. */
export default async function SavedRoastersRedirect({ params }: { params: Promise<{ locale: string }> }) {
  permanentRedirect(localePath((await params).locale, "/dashboard/saved"));
}
