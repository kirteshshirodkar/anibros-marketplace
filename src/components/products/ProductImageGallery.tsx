"use client";

import { useEffect, useState } from "react";
import type { ProductDetailImage } from "@/types/product";

interface ProductImageGalleryProps {
  images: ProductDetailImage[];
  productName: string;
}

export default function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setActiveImage(0);
  }, [images[0]?.id]);
  const selectedImage = images[activeImage];

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div
        className="
          aspect-square overflow-hidden rounded-3xl
          border border-[#EAE3D7] bg-[#F5F1E8] p-4
          shadow-[8px_8px_18px_#ded9d0,-8px_-8px_18px_#ffffff]
        "
      >
        <div
          className="
            flex h-full w-full items-center justify-center
            overflow-hidden rounded-2xl bg-[#EEE9DF]
            shadow-[inset_4px_4px_10px_#dcd6cc,inset_-4px_-4px_10px_#ffffff]
          "
        >
          {selectedImage ? (
            <img
              src={selectedImage.url}
              alt={selectedImage.alt || productName}
              className="h-full w-full object-contain p-4"
            />
          ) : (
            <div className="text-center">
              <span className="text-5xl text-[#A7835B]">✦</span>
              <p className="mt-3 text-sm text-[#8C887F]">No image available</p>
            </div>
          )}
        </div>
      </div>

      {/* Thumbnail Gallery */}
      {images.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveImage(index)}
              aria-label={`View product image ${index + 1}`}
              aria-pressed={activeImage === index}
              className={`
                h-20 w-20 overflow-hidden rounded-xl
                border bg-[#F5F1E8] p-1.5
                transition-all duration-200
                ${
                  activeImage === index
                    ? "border-[#A7835B] shadow-[inset_2px_2px_5px_#ded9d0,inset_-2px_-2px_5px_#ffffff]"
                    : "border-[#EAE3D7] shadow-[3px_3px_7px_#ded9d0,-3px_-3px_7px_#ffffff] hover:border-[#A7835B]/50"
                }
              `}
            >
              <img
                src={image.url}
                alt={image.alt || `${productName} image ${index + 1}`}
                className="h-full w-full rounded-lg object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
