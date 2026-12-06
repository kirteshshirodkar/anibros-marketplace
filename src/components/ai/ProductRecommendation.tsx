
"use client";

import Link from "next/link";
import {
  ImageIcon,
  ShoppingBag,
  Check,
  Plus,
} from "lucide-react";

import type { AIRecommendedProduct } from "@/types/ai-chat";

interface ProductRecommendationProps {
  product: AIRecommendedProduct;
  isSelected: boolean;
  onToggleCompare: (product: AIRecommendedProduct) => void;
  isSelectionDisabled: boolean;
}

export default function ProductRecommendation({
  product,
  isSelected,
  onToggleCompare,
  isSelectionDisabled,
}: ProductRecommendationProps) {
  const image = product.images[0];

  return (
    <div className="overflow-hidden rounded-xl border bg-background transition hover:border-primary/40">
      <div className="flex gap-3 p-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
          {image?.url ? (
            <img
              src={image.url}
              alt={image.alt || product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ImageIcon className="h-6 w-6" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="line-clamp-2 text-sm font-semibold">
            {product.name}
          </h4>

          <p className="mt-1 text-xs text-muted-foreground">
            {product.category}
          </p>

          <p className="mt-2 font-semibold text-primary">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </p>

          <p
            className={`mt-1 text-xs ${
              product.stock > 0
                ? "text-green-600"
                : "text-destructive"
            }`}
          >
            {product.stock > 0
              ? `${product.stock} available`
              : "Out of stock"}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t px-3 py-2">
        <Link
          href={`/products/${product.slug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          View product
        </Link>

        <button
          type="button"
          onClick={() => onToggleCompare(product)}
          disabled={!isSelected && isSelectionDisabled}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
            isSelected
              ? "bg-primary/10 text-primary"
              : "bg-muted text-foreground hover:bg-primary/10 hover:text-primary"
          }`}
        >
          {isSelected ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Selected
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              Compare
            </>
          )}
        </button>
      </div>
    </div>
  );
}
