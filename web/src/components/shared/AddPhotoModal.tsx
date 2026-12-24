"use client";

import { useState } from "react";
import { UploadButton } from "@/lib/uploadthing";
import { useUploadContent } from "@/lib/use-upload-content";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

interface AddPhotoModalProps {
  entityType: "CAFE" | "ROASTER";
  entityId: string;
  onClose: () => void;
}

export function AddPhotoModal({
  entityType,
  entityId,
  onClose,
}: AddPhotoModalProps) {
  const router = useRouter();
  const t = useTranslations("common");
  const uploadContent = useUploadContent();
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-8 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{t("addPhotoTitle")}</h3>
          <button
            onClick={onClose}
            aria-label={t("close")}
            className="text-gray-400 hover:text-gray-600 text-xl"
          >
            ✕
          </button>
        </div>

        {message && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm ${
              message.type === "success"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            <p className="mb-2">{message.text}</p>
            <button
              onClick={() => {
                if (message.type === "success") {
                  router.refresh();
                }
                onClose();
              }}
              className="text-xs underline hover:no-underline"
            >
              {message.type === "success" ? t("close") : t("dismiss")}
            </button>
          </div>
        )}

        <p className="text-sm text-gray-500 mb-4">
          {t("addPhotoReviewNote")}
        </p>

        <div className="flex flex-col items-center gap-3 border-2 border-dashed border-gray-300 rounded-xl p-8">
          <UploadButton
            content={uploadContent}
            endpoint="userImage"
            input={{ entityType, entityId }}
            onClientUploadComplete={() => {
              setMessage({
                type: "success",
                text: t("addPhotoSubmitted"),
              });
            }}
            onUploadError={(error: Error) => {
              setMessage({ type: "error", text: error.message });
            }}
            appearance={{
              button:
                "bg-primary text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-accent-hover ut-uploading:bg-amber-400",
              allowedContent: "text-gray-400 text-xs mt-2",
            }}
          />
        </div>
      </div>
    </div>
  );
}
