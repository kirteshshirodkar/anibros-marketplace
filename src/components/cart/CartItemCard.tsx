
"use client";

import Image from "next/image";
import Link from "next/link";

import type { CartItem } from "@/types/cart";

interface CartItemCardProps {
  item: CartItem;
  isUpdating: boolean;
  isRemoving: boolean;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
}

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export default function CartItemCard({
  item,
  isUpdating,
  isRemoving,
  onUpdateQuantity,
  onRemove,
}: CartItemCardProps) {
  const availableStock = item.variant
    ? item.variant.stock
    : item.product.stock;

  const canIncrease =
    item.isAvailable &&
    item.quantity < availableStock &&
    item.quantity < 99;

  return (
    <article className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-4 shadow-[5px_5px_12px_#ded9d0,-5px_-5px_12px_#ffffff] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        {/* Product image */}
        <Link
          href={`/products/${item.product.slug}`}
          className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-[#EEE9DF] shadow-[inset_3px_3px_7px_#dcd6cc,inset_-3px_-3px_7px_#ffffff] sm:h-32 sm:w-32"
        >
          {item.product.image?.url ? (
            <Image
              src={item.product.image.url}
              alt={
                item.product.image.alt || item.product.name
              }
              fill
              sizes="(max-width: 640px) 100vw, 128px"
              className="object-contain p-3"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-3xl text-[#A7835B]">
              ✦
            </div>
          )}
        </Link>

        {/* Product information */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
          <div>
            <Link
              href={`/products/${item.product.slug}`}
              className="font-semibold text-[#292923] transition hover:text-[#A7835B]"
            >
              {item.product.name}
            </Link>

            <p className="mt-1 text-xs text-[#8C887F]">
              Sold by {item.product.store}
            </p>

            {item.variant && (
              <p className="mt-2 text-sm text-[#777166]">
                {item.variant.name}: {item.variant.value}
              </p>
            )}

            <p className="mt-2 text-sm font-semibold text-[#A7835B]">
              {currency.format(Number(item.unitPrice))} each
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Quantity controls */}
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-xl border border-[#EAE3D7] bg-[#F5F1E8] shadow-[inset_3px_3px_6px_#ded9d0,inset_-3px_-3px_6px_#ffffff]">
                <button
                  type="button"
                  disabled={isUpdating || item.quantity <= 1}
                  onClick={() =>
                    onUpdateQuantity(item.id, item.quantity - 1)
                  }
                  aria-label="Decrease quantity"
                  className="px-3 py-2 text-lg text-[#292923] transition hover:text-[#A7835B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>

                <span className="min-w-8 text-center text-sm font-semibold text-[#292923]">
                  {item.quantity}
                </span>

                <button
                  type="button"
                  disabled={isUpdating || !canIncrease}
                  onClick={() =>
                    onUpdateQuantity(item.id, item.quantity + 1)
                  }
                  aria-label="Increase quantity"
                  className="px-3 py-2 text-lg text-[#292923] transition hover:text-[#A7835B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>

              {isUpdating && (
                <span className="text-xs text-[#8C887F]">
                  Updating...
                </span>
              )}
            </div>

            {/* Item total and remove */}
            <div className="flex items-center gap-4">
              <p className="font-bold text-[#292923]">
                {currency.format(Number(item.lineTotal))}
              </p>

              <button
                type="button"
                disabled={isRemoving || isUpdating}
                onClick={() => onRemove(item.id)}
                className="text-sm font-medium text-red-700 transition hover:text-red-900 disabled:opacity-40"
              >
                {isRemoving ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {!item.isAvailable && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          This item is currently unavailable or its quantity
          exceeds available stock. Please remove it or adjust
          the quantity.
        </p>
      )}
    </article>
  );
}
