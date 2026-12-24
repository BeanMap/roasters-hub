import { permanentRedirect } from "next/navigation";
import { localePath } from "@/lib/seo";

export default async function SuggestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  permanentRedirect(localePath(locale, "/register/cafe"));
}
