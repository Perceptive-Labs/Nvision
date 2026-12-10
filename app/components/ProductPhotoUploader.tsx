"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { readAndCompressImages } from "../utils/imageUpload";

interface ProductPhotoUploaderProps {
  productImage: string;
  referenceImages?: string[];
  productName?: string;
  compact?: boolean;
  onChange: (productImage: string, referenceImages: string[]) => void;
}

export function ProductPhotoUploader({
  productImage,
  referenceImages = [],
  productName,
  compact = false,
  onChange,
}: ProductPhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const allPhotos = [
    ...(productImage ? [productImage] : []),
    ...referenceImages.filter((img) => img && img !== productImage),
  ];

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsProcessing(true);
    try {
      const compressed = await readAndCompressImages(files);
      if (compressed.length === 0) return;

      const isDefaultDemo =
        !productImage || productImage.includes("demo-ring");

      if (isDefaultDemo && referenceImages.length === 0) {
        const [first, ...rest] = compressed;
        onChange(first, rest);
      } else {
        const nextRefs = [...referenceImages, ...compressed];
        onChange(
          productImage || nextRefs[0],
          productImage ? nextRefs : nextRefs.slice(1)
        );
      }
    } finally {
      setIsProcessing(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleSetPrimary = (photo: string) => {
    if (photo === productImage) return;
    const nextRefs = allPhotos.filter((p) => p !== photo);
    onChange(photo, nextRefs);
  };

  const handleRemovePhoto = (photo: string) => {
    const remaining = allPhotos.filter((p) => p !== photo);
    const nextPrimary = remaining[0] ?? "";
    const nextRefs = remaining.slice(1);
    onChange(nextPrimary, nextRefs);
  };

  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-start gap-3">
        <div
          className={`${
            compact ? "w-20 h-20" : "w-24 h-24"
          } shrink-0 overflow-hidden bg-nv-surface-alt border border-nv-border flex items-center justify-center relative group`}
        >
          {productImage ? (
            <>
              <Image
                src={productImage}
                alt={productName || "Jewellery product"}
                fill
                unoptimized
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemovePhoto(productImage)}
                title="Remove photo"
                aria-label="Remove photo"
                className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-1 right-1 w-5 h-5 bg-black/70 text-white text-[10px] flex items-center justify-center hover:bg-red-600 cursor-pointer"
              >
                <svg
                  className="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-1 text-nv-ink-4 hover:text-nv-accent p-2 text-center cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="3" y="3" width="18" height="18" rx="1" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span className="text-[10px]">No photo</span>
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="text-[10px] uppercase tracking-[0.1em] text-nv-ink-4 font-semibold">
            Piece Photographs
          </div>
          <p className="text-[11px] text-nv-ink-3 leading-snug">
            {allPhotos.length > 0
              ? `${allPhotos.length} ${
                  allPhotos.length === 1 ? "photo" : "photos"
                } attached`
              : "Add product or reference photos"}
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelected}
            className="hidden"
          />
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => inputRef.current?.click()}
            className="rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1 text-[11px] font-medium text-nv-ink hover:border-nv-accent hover:text-nv-accent transition-colors cursor-pointer disabled:opacity-50"
          >
            {isProcessing ? "Uploading..." : "+ Upload Photo(s)"}
          </button>
        </div>
      </div>

      {allPhotos.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {allPhotos.map((photo, idx) => {
            const isPrimary = idx === 0;
            return (
              <div
                key={`${photo.slice(0, 32)}-${idx}`}
                className={`relative w-10 h-10 overflow-hidden border group ${
                  isPrimary
                    ? "border-nv-accent ring-1 ring-nv-accent"
                    : "border-nv-border hover:border-nv-accent"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSetPrimary(photo)}
                  title={isPrimary ? "Main photo" : "Set as main photo"}
                  className="w-full h-full relative block cursor-pointer"
                >
                  <Image
                    src={photo}
                    alt={`Photo ${idx + 1}`}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(photo)}
                  title="Remove photo"
                  aria-label="Remove photo"
                  className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-0 right-0 w-4 h-4 bg-black/75 text-white flex items-center justify-center hover:bg-red-600 cursor-pointer"
                >
                  <svg
                    className="w-2.5 h-2.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
