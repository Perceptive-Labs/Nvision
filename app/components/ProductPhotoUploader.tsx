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
        onChange(productImage || nextRefs[0], productImage ? nextRefs : nextRefs.slice(1));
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
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#E7E2D8] bg-[#FAF8F5] p-3 w-full">
      {/* Main Product Photo */}
      <div
        className={`w-full aspect-square ${
          compact ? "max-w-[120px]" : "max-w-[180px]"
        } rounded-lg overflow-hidden bg-white border border-[#E7E2D8] flex items-center justify-center relative group`}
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
              className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white text-xs flex items-center justify-center hover:bg-red-600 cursor-pointer"
            >
              ✕
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-1 text-[#8C867D] hover:text-[#9A722A] p-3 text-center cursor-pointer"
          >
            <svg
              className="w-6 h-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span className="text-[11px] font-medium">No photo</span>
          </button>
        )}
      </div>

      {/* Upload Button */}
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
        className="mt-2.5 w-full max-w-[180px] rounded-lg border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#18181B] hover:border-[#9A722A] hover:text-[#9A722A] transition-colors cursor-pointer disabled:opacity-50"
      >
        {isProcessing
          ? "Processing..."
          : allPhotos.length > 0
          ? "+ Upload Photo(s)"
          : "Upload Photo(s)"}
      </button>

      {/* Multi-Photo Thumbnail Strip */}
      {allPhotos.length > 1 && (
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 w-full">
          {allPhotos.map((photo, idx) => {
            const isPrimary = idx === 0;
            return (
              <div
                key={`${photo.slice(0, 32)}-${idx}`}
                className={`relative w-10 h-10 rounded-md overflow-hidden border group ${
                  isPrimary
                    ? "border-[#9A722A] ring-1 ring-[#9A722A]"
                    : "border-[#D8D1C5] hover:border-[#9A722A]"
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
                  className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-black/75 text-white text-[9px] flex items-center justify-center hover:bg-red-600 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}

      {!compact && productName && (
        <span className="text-[11px] font-medium text-[#64605A] mt-2 text-center line-clamp-2">
          {productName}
        </span>
      )}
    </div>
  );
}
