
"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Boxes,
  Loader2,
  Package,
  X,
} from "lucide-react";

import type {
  InventoryProduct,
  InventoryVariant,
  UpdateInventoryInput,
} from "@/types/seller-inventory";

interface StockUpdateDialogProps {
  product: InventoryProduct | null;
  isOpen: boolean;
  isUpdating: boolean;
  onClose: () => void;
  onSubmit: (
    productId: string,
    data: UpdateInventoryInput
  ) => Promise<void>;
}

export default function StockUpdateDialog({
  product,
  isOpen,
  isUpdating,
  onClose,
  onSubmit,
}: StockUpdateDialogProps) {
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [stock, setStock] = useState("");
  const [error, setError] = useState("");

  const hasVariants = Boolean(product?.hasVariants);

  const selectedVariant = product?.variants.find(
    (variant) => variant.id === selectedVariantId
  );

  useEffect(() => {
    if (!isOpen || !product) return;

    setSelectedVariantId(product.variants[0]?.id ?? "");
    setStock(
      String(
        product.hasVariants
          ? product.variants[0]?.stock ?? 0
          : product.stock
      )
    );
    setError("");
  }, [isOpen, product]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isUpdating) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, isUpdating, onClose]);

  if (!isOpen || !product) return null;

  const handleVariantChange = (variantId: string) => {
    const variant = product.variants.find(
      (item) => item.id === variantId
    );

    setSelectedVariantId(variantId);
    setStock(String(variant?.stock ?? 0));
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const quantity = Number(stock);

    if (stock.trim() === "" || !Number.isInteger(quantity)) {
      setError("Enter a valid whole number.");
      return;
    }

    if (quantity < 0 || quantity > 1000000) {
      setError("Stock must be between 0 and 1,000,000.");
      return;
    }

    if (hasVariants && !selectedVariantId) {
      setError("Please select a variant.");
      return;
    }

    const data: UpdateInventoryInput = hasVariants
      ? {
          type: "VARIANT",
          variantId: selectedVariantId,
          stock: quantity,
        }
      : {
          type: "PRODUCT",
          stock: quantity,
        };

    try {
      await onSubmit(product.id, data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update stock. Please try again."
      );
    }
  };

  const currentStock = hasVariants
    ? selectedVariant?.stock ?? 0
    : product.stock;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isUpdating) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-dialog-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/60 bg-[#EAE7DF] shadow-[8px_8px_24px_#00000025,-4px_-4px_18px_#ffffff]"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#D8D4CA] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1E8D9]">
              {hasVariants ? (
                <Boxes size={21} className="text-[#8B704B]" />
              ) : (
                <Package size={21} className="text-[#8B704B]" />
              )}
            </div>

            <div>
              <h2
                id="stock-dialog-title"
                className="text-lg font-semibold text-[#292923]"
              >
                Manage Stock
              </h2>
              <p className="mt-0.5 text-sm text-[#777368]">
                Update product inventory quantity
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-[#777368] transition hover:bg-[#F3F0E8] disabled:opacity-40"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {/* Product information */}
          <div className="rounded-xl border border-[#D8D4CA] bg-[#F3F0E8] p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#918B7E]">
              Product
            </p>

            <p className="mt-1 font-semibold text-[#292923]">
              {product.name}
            </p>

            <p className="mt-1 text-xs text-[#777368]">
              {hasVariants
                ? "Variant-based inventory"
                : "Simple product inventory"}
            </p>
          </div>

          {/* Variant selector */}
          {hasVariants && (
            <div className="space-y-2">
              <label
                htmlFor="inventory-variant"
                className="block text-sm font-medium text-[#625D52]"
              >
                Select Variant
              </label>

              <select
                id="inventory-variant"
                value={selectedVariantId}
                onChange={(event) =>
                  handleVariantChange(event.target.value)
                }
                disabled={isUpdating}
                className="h-12 w-full rounded-xl border border-[#D8D4CA] bg-[#F3F0E8] px-3 text-sm text-[#292923] outline-none transition focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20"
              >
                {product.variants.map((variant: InventoryVariant) => (
                  <option key={variant.id} value={variant.id}>
                    {variant.name}: {variant.value} — {variant.stock} units
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Current stock */}
          <div className="flex items-center justify-between rounded-xl bg-[#E2DED5] px-4 py-3">
            <span className="text-sm text-[#777368]">
              Current stock
            </span>

            <span className="text-sm font-semibold tabular-nums text-[#292923]">
              {currentStock.toLocaleString("en-IN")} units
            </span>
          </div>

          {/* New stock quantity */}
          <div className="space-y-2">
            <label
              htmlFor="inventory-stock"
              className="block text-sm font-medium text-[#625D52]"
            >
              New Stock Quantity
            </label>

            <input
              id="inventory-stock"
              type="number"
              min="0"
              max="1000000"
              step="1"
              inputMode="numeric"
              value={stock}
              onChange={(event) => {
                setStock(event.target.value);
                setError("");
              }}
              disabled={isUpdating}
              placeholder="Enter stock quantity"
              className="h-12 w-full rounded-xl border border-[#D8D4CA] bg-[#F3F0E8] px-4 text-sm text-[#292923] outline-none transition placeholder:text-[#A29C90] focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20 disabled:opacity-60"
            />

            <p className="text-xs text-[#918B7E]">
              Enter 0 if the product or variant is out of stock.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isUpdating}
              className="h-11 rounded-xl border border-[#D8D4CA] px-5 text-sm font-medium text-[#625D52] transition hover:bg-[#F3F0E8] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isUpdating || (hasVariants && !selectedVariantId)}
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#292923] px-5 text-sm font-semibold text-white transition hover:bg-[#454538] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUpdating && <Loader2 size={16} className="animate-spin" />}
              {isUpdating ? "Updating..." : "Update Stock"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
