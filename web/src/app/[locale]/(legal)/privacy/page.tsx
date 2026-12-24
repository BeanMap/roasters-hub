import { LegalPage, legalMetadata } from "@/components/shared/LegalPage";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = (props: Props) => legalMetadata("privacy", props);

export default function PrivacyPage({ params }: Props) {
  return <LegalPage page="privacy" params={params} />;
}
