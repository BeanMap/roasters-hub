import { LegalPage, legalMetadata } from "@/components/shared/LegalPage";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = (props: Props) => legalMetadata("impressum", props);

export default function ImpressumPage({ params }: Props) {
  return <LegalPage page="impressum" params={params} />;
}
