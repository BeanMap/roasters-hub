import { LegalPage, legalMetadata } from "@/components/shared/LegalPage";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = (props: Props) => legalMetadata("cookies", props);

export default function CookiesPage({ params }: Props) {
  return <LegalPage page="cookies" params={params} />;
}
