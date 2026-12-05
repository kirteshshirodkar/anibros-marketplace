
"use client";

import { useState } from "react";
import type {
  ProductDetails,
  ProductVariant,
} from "@/types/product";

interface ProductPurchasePanelProps {
  product: ProductDetails;
}

export default function ProductPurchasePanel({
  product,
}: ProductPurchasePanelProps) {
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const selectedVariant: ProductVariant | undefined =
    product.variants.find(
      (variant) => variant.id === selectedVariantId
    );

  const currentPrice = selectedVariant?.price
    ? Number(selectedVariant.price)
    : Number(product.price);

  const availableStock = selectedVariant
    ? selectedVariant.stock
    : product.stock;

  const requiresVariant = product.variants.length > 0;
  const canPurchase =
    availableStock > 0 &&
    (!requiresVariant || Boolean(selectedVariant));

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(currentPrice);

  const formattedTotal = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(currentPrice * quantity);

  function handleVariantChange(value: string) {
    setSelectedVariantId(value);
    setQuantity(1);
    setMessage("");
  }

  function decreaseQuantity() {
    setQuantity((current) => Math.max(1, current - 1));
    setMessage("");
  }

  function increaseQuantity() {
    setQuantity((current) =>
      Math.min(availableStock, current + 1)
    );
    setMessage("");
  }

  function handleAddToCart() {
    if (!canPurchase) {
      return;
    }

    if (quantity > availableStock) {
      setMessage("Requested quantity is not available.");
      return;
    }

    setMessage(
      "Your selection is ready. Cart functionality will be connected in the next step."
    );
  }

  return (
    <div
      className="
        rounded-2xl border border-[#EAE3D7]
        bg-[#F5F1E8] p-5 sm:p-6
        shadow-[7px_7px_16px_#ded9d0,-7px_-7px_16px_#ffffff]
      "
    >
      {/* Price */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8C887F]">
          Price
        </p>

        <p className="mt-2 text-3xl font-bold tracking-tight text-[#292923]">
          {formattedPrice}
        </p>

        {selectedVariant?.price && (
          <p className="mt-1 text-xs text-[#8C887F]">
            Variant-specific price
          </p>
        )}
      </div>

      {/* Variant Selector */}
      {requiresVariant && (
        <div className="mt-6">
          <label
            htmlFor="product-variant"
            className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#777166]"
          >
            Select an option
          </label>

          <select
            id="product-variant"
            value={selectedVariantId}
            onChange={(event) =>
              handleVariantChange(event.target.value)
            }
            className="
              w-full rounded-xl border border-[#EAE3D7]
              bg-[#F5F1E8] px-4 py-3 text-sm text-[#292923]
              outline-none
              shadow-[inset_3px_3px_6px_#ded9d0,inset_-3px_-3px_6px_#ffffff]
              focus:border-[#A7835B]/50
            "
          >
            <option value="">Choose an option</option>

            {product.variants.map((variant) => (
              <option
                key={variant.id}
                value={variant.id}
                disabled={variant.stock <= 0}
              >
                {variant.name}: {variant.value}
                {variant.stock <= 0 ? " (Out of stock)" : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Availability */}
      <div className="mt-5 flex items-center gap-2">
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            availableStock > 0 ? "bg-[#75836A]" : "bg-[#A45E50]"
          }`}
        />

        <span
          className={`text-sm font-medium ${
            availableStock > 0 ? "text-[#75836A]" : "text-[#A45E50]"
          }`}
        >
          {availableStock > 0
            ? `${availableStock} available`
            : "Out of stock"}
        </span>
      </div>

      {/* Quantity */}
      <div className="mt-6">
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#777166]">
          Quantity
        </label>

        <div className="inline-flex items-center gap-4 rounded-xl border border-[#EAE3D7] bg-[#F5F1E8] p-2 shadow-[inset_3px_3px_6px_#ded9d0,inset_-3px_-3px_6px_#ffffff]">
          <button
            type="button"
            onClick={decreaseQuantity}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="
              flex h-9 w-9 items-center justify-center rounded-lg
              bg-[#F5F1E8] text-lg text-[#292923]
              shadow-[3px_3px_6px_#ded9d0,-3px_-3px_6px_#ffffff]
              transition hover:text-[#A7835B]
              disabled:cursor-not-allowed disabled:opacity-40
            "
          >
            −
          </button>

          <span
            className="min-w-6 text-center text-sm font-semibold text-[#292923]"
            aria-live="polite"
          >
            {quantity}
          </span>

          <button
            type="button"
            onClick={increaseQuantity}
            disabled={!canPurchase || quantity >= availableStock}
            aria-label="Increase quantity"
            className="
              flex h-9 w-9 items-center justify-center rounded-lg
              bg-[#F5F1E8] text-lg text-[#292923]
              shadow-[3px_3px_6px_#ded9d0,-3px_-3px_6px_#ffffff]
              transition hover:text-[#A7835B]
              disabled:cursor-not-allowed disabled:opacity-40
            "
          >
            +
          </button>
        </div>
      </div>

      {/* Total */}
      <div className="mt-6 flex items-center justify-between border-t border-[#E5DED2] pt-5">
        <span className="text-sm text-[#777166]">
          Subtotal
        </span>

        <span className="text-lg font-bold text-[#292923]">
          {formattedTotal}
        </span>
      </div>

      {/* Add to Cart */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!canPurchase}
        className="
          mt-6 w-full rounded-xl bg-[#292923] px-5 py-4
          text-sm font-semibold tracking-wide text-[#F5F1E8]
          shadow-[4px_4px_9px_#d5cfc5,-4px_-4px_9px_#ffffff]
          transition-all duration-200
          hover:bg-[#A7835B]
          active:scale-[0.98]
          disabled:cursor-not-allowed disabled:opacity-40
          disabled:hover:bg-[#292923]
        "
      >
        {!canPurchase
          ? availableStock <= 0
            ? "Out of Stock"
            : "Select an Option"
          : "Add to Cart"}
      </button>

      {message && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-[#DCCDB9] bg-[#EFE8DC] p-3 text-sm leading-6 text-[#777166]"
        >
          {message}
        </p>
      )}
    </div>
  );
}
