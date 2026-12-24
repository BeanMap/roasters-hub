"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { deleteImage } from "@/actions/image.actions";
import { NoticeBox, StatusPill, type Notice } from "@/components/dashboard/ui";
import { Link, useRouter } from "@/i18n/navigation";

type Photo = {
  id: string;
  url: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  date: string;
  name: string | null;
  href: string | null;
};

export function MyPhotosClient({ photos }: { photos: Photo[] }) {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const remove = async (id: string) => {
    if (!confirm(t("photoDeleteConfirm"))) return;
    setDeleting(id);
    const result = await deleteImage(id).catch(() => null);
    setNotice(result?.success ? { type: "success", text: t("coverRemoved") } : { type: "error", text: t("error") });
    if (result?.success) router.refresh();
    setDeleting(null);
  };

  return (
    <>
      <NoticeBox notice={notice} />
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo) => (
          <li key={photo.id}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-container">
              <Image src={photo.url} alt={photo.name ?? ""} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
            </div>
            <div className="mt-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                {photo.name &&
                  (photo.href ? (
                    <Link href={photo.href} className="font-semibold hover:text-primary">{photo.name}</Link>
                  ) : (
                    <span className="font-semibold">{photo.name}</span>
                  ))}
                <p className="text-sm text-on-surface-variant">{photo.date}</p>
              </div>
              <StatusPill status={photo.status} label={t(`photoStatus.${photo.status}`)} />
            </div>
            <button
              type="button"
              onClick={() => void remove(photo.id)}
              disabled={deleting === photo.id}
              className="mt-2 text-sm text-error hover:underline disabled:opacity-50"
            >
              {t(deleting === photo.id ? "removing" : "remove")}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
