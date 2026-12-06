
"use client";

import {
  ArrowLeftRight,
  X,
  Trash2,
  Loader2,
} from "lucide-react";

import type { AIRecommendedProduct } from "@/types/ai-chat";

interface ProductComparisonProps {
  products: AIRecommendedProduct[];
  onRemove: (slug: string) => void;
  onClear: () => void;
  onCompare: () => void;
  isComparing: boolean;
}

export default function ProductComparison({
  products,
  onRemove,
  onClear,
  onCompare,
  isComparing,
}: ProductComparisonProps) {
  if (products.length === 0) return null;

  const canCompare = products.length >= 2 && !isComparing;

  return (
    <div className="border-t bg-background p-3 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h4 className="text-sm font-semibold">
            Compare products
          </h4>
          <p className="text-xs text-muted-foreground">
            {products.length} of 4 products selected
          </p>
        </div>

        <button
          type="button"
          onClick={onClear}
          disabled={isComparing}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {products.map((product) => (
          <div
            key={product.slug}
            className="flex max-w-full items-center gap-2 rounded-full border bg-muted px-2 py-1"
          >
            <span className="max-w-[150px] truncate text-xs font-medium">
              {product.name}
            </span>

            <button
              type="button"
              onClick={() => onRemove(product.slug)}
              disabled={isComparing}
              aria-label={`Remove ${product.name}`}
              className="text-muted-foreground hover:text-destructive disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onCompare}
        disabled={!canCompare}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isComparing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Comparing products...
          </>
        ) : (
          <>
            <ArrowLeftRight className="h-4 w-4" />
            {products.length < 2
              ? "Select at least 2 products"
              : "Compare products"}
          </>
        )}
      </button>
    </div>
  );
}
