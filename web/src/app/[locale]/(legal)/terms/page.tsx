import { LegalPage, legalMetadata } from "@/components/shared/LegalPage";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = (props: Props) => legalMetadata("terms", props);

export default function TermsPage({ params }: Props) {
  return <LegalPage page="terms" params={params} />;
}
