import { useTranslations } from "next-intl";

/** Localized texts for Uploadthing's UploadButton, which is English-only by default. */
export function useUploadContent() {
  const t = useTranslations("common");
  return {
    button: ({ ready, isUploading }: { ready: boolean; isUploading: boolean }) =>
      t(isUploading ? "uploadingFile" : ready ? "chooseFile" : "preparing"),
    allowedContent: () => t("imageUpTo"),
  };
}
