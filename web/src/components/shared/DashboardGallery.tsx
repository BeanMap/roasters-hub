"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import { UploadButton } from "@/lib/uploadthing";
import { useUploadContent } from "@/lib/use-upload-content";
import { deleteImage, setPrimaryImage } from "@/actions/image.actions";
import { useTranslations } from "next-intl";

export interface GalleryImage {
  id: string;
  url: string;
  isPrimary: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

interface DashboardGalleryProps {
  images: GalleryImage[];
  entityType: "CAFE" | "ROASTER";
  entityId: string;
  maxImages: number;
}

export function DashboardGallery({
  images,
  entityType,
  entityId,
  maxImages,
}: DashboardGalleryProps) {
  const router = useRouter();
  const uploadContent = useUploadContent();
  const t = useTranslations("common");
  const td = useTranslations("dashboard");
  const [loading, setLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const activeImages = images.filter((img) => img.status !== "REJECTED");
  const remaining = Math.max(0, maxImages - activeImages.length);

  const handleDelete = async (id: string) => {
    if (!confirm(t("deleteImageConfirm"))) return;
    setLoading(id);
    const result = await deleteImage(id);
    if (result.success) {
      setMessage({ type: "success", text: t("imageDeleted") });
      router.refresh();
    } else {
      setMessage({ type: "error", text: td("error") });
    }
    setLoading(null);
  };

  const handleSetPrimary = async (id: string) => {
    setLoading(id);
    const result = await setPrimaryImage(id);
    if (result.success) {
      setMessage({ type: "success", text: t("primaryImageUpdated") });
      router.refresh();
    } else {
      setMessage({ type: "error", text: td("error") });
    }
    setLoading(null);
  };

  return (
    <section className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 border border-outline-variant/60 mb-8">
      <h2 className="text-2xl mb-2">{t("gallery")}</h2>
      <p className="text-sm text-on-surface-variant/60 mb-6">
        {t("galleryStatus", { used: activeImages.length, max: maxImages })}
      </p>

      {message && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm ${
            message.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {images.map((img) => (
            <div
              key={img.id}
              className="relative rounded-lg overflow-hidden border border-outline-variant group"
            >
              <div className="aspect-square relative">
                <Image
                  src={img.url}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="200px"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </div>
              <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between gap-2">
                {img.status === "PENDING" && (
                  <span className="bg-primary text-white text-xs px-2 py-1 rounded font-medium">
                    {t("awaitingApproval")}
                  </span>
                )}
                {img.isPrimary && (
                  <span className="bg-green-600 text-white text-xs px-2 py-1 rounded font-medium">
                    {t("cover")}
                  </span>
                )}
                <div className="flex gap-1 ml-auto ">
                  {img.status === "APPROVED" && !img.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(img.id)}
                      disabled={loading === img.id}
                      className="bg-black/60 text-white text-xs px-2 py-1 rounded hover:bg-black/80 disabled:opacity-50"
                      title={t("setAsCover")}
                      aria-label={t("setAsCover")}
                    >
                      {loading === img.id ? "..." : "\u2605"}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(img.id)}
                    disabled={loading === img.id}
                    className="bg-red-600/80 text-white text-xs px-2 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                    title={t("delete")}
                    aria-label={t("delete")}
                  >
                    {loading === img.id ? "..." : "\u2715"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {remaining > 0 && (
        <div className="flex flex-col items-center gap-3 border-2 border-dashed border-outline-variant/30 rounded-xl p-6 bg-surface-container-low">
          <p className="text-on-surface-variant/70 text-sm">
            {activeImages.length === 0
              ? t("addFirstPhoto")
              : t("addAnotherPhoto")}
          </p>
          <UploadButton
            content={uploadContent}
            endpoint="userImage"
            input={{ entityType, entityId }}
            onClientUploadComplete={() => {
              setMessage({ type: "success", text: t("photoUploadedSubmitted") });
              router.refresh();
            }}
            onUploadError={() => {
              setMessage({ type: "error", text: td("error") });
            }}
            appearance={{
              button:
                "bg-primary text-on-primary px-6 py-3 rounded-lg text-sm font-medium hover:bg-primary-container transition-colors ut-uploading:bg-primary/50",
              allowedContent: "text-on-surface-variant/50 text-xs mt-2",
            }}
          />
        </div>
      )}

      {remaining === 0 && (
        <div className="text-center py-4 text-on-surface-variant/50 text-sm">
          {t("maxImagesReached")}
        </div>
      )}
    </section>
  );
}
