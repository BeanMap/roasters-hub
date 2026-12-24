"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ImageLightbox } from "@/components/shared/ImageLightbox";

interface GalleryImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

interface ImageGalleryProps {
  images: GalleryImage[];
  /** Place name, used for the photo descriptions. */
  name: string;
}

export function ImageGallery({
  images,
  name,
}: ImageGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const t = useTranslations("profiles");

  if (images.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {images.map((img, i) => (
          <button
            type="button"
            key={img.id}
            aria-label={t("photoOf", { name, n: i + 1 })}
            className={`relative block w-full cursor-pointer overflow-hidden rounded-lg group ${
              img.isPrimary && i === 0
                ? "sm:col-span-2 sm:row-span-2"
                : ""
            }`}
            onClick={() => setLightboxIndex(i)}
          >
            <div
              className={`relative w-full ${
                img.isPrimary && i === 0 ? "aspect-[4/3]" : "aspect-square"
              }`}
            >
              <Image
                src={img.url}
                alt=""
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            </div>
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <ImageLightbox
          images={images}
          name={name}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}
