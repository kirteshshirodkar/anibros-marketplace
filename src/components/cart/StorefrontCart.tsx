
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import CartItemCard from "./CartItemCard";
import CartSummary from "./CartSummary";

import type {
  CartApiResponse,
  CartData,
} from "@/types/cart";

export default function StorefrontCart() {
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(
    null
  );
  const [removingItemId, setRemovingItemId] = useState<string | null>(
    null
  );
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/cart", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data: CartApiResponse = await response.json();

      if (!response.ok || !data.success || !data.cart) {
        throw new Error(
          data.message ||
            (response.status === 401
              ? "Please log in to view your cart."
              : "Unable to load your cart.")
        );
      }

      setCart(data.cart);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your cart."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  async function updateQuantity(
    itemId: string,
    quantity: number
  ) {
    try {
      setUpdatingItemId(itemId);
      setError("");

      const response = await fetch(`/api/cart/${itemId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity }),
      });

      const data: CartApiResponse = await response.json();

      if (!response.ok || !data.success || !data.cart) {
        throw new Error(
          data.message || "Unable to update item quantity."
        );
      }

      setCart(data.cart);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update item quantity."
      );
    } finally {
      setUpdatingItemId(null);
    }
  }

  async function removeItem(itemId: string) {
    try {
      setRemovingItemId(itemId);
      setError("");

      const response = await fetch(`/api/cart/${itemId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data: CartApiResponse = await response.json();

      if (!response.ok || !data.success || !data.cart) {
        throw new Error(
          data.message || "Unable to remove this item."
        );
      }

      setCart(data.cart);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove this item."
      );
    } finally {
      setRemovingItemId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#E5DED2] border-t-[#A7835B]" />
          <p className="mt-4 text-sm text-[#8C887F]">
            Loading your shopping cart...
          </p>
        </div>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-8 text-center shadow-[5px_5px_12px_#ded9d0,-5px_-5px_12px_#ffffff]">
        <h2 className="text-xl font-bold text-[#292923]">
          Unable to load cart
        </h2>

        <p className="mt-3 text-sm text-[#8C887F]">
          {error}
        </p>

        <button
          type="button"
          onClick={loadCart}
          className="mt-6 rounded-xl bg-[#292923] px-6 py-3 text-sm font-semibold text-[#F5F1E8] transition hover:bg-[#A7835B]"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="rounded-3xl border border-[#EAE3D7] bg-[#F5F1E8] px-6 py-16 text-center shadow-[7px_7px_16px_#ded9d0,-7px_-7px_16px_#ffffff]">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F5F1E8] text-4xl text-[#A7835B] shadow-[inset_4px_4px_9px_#ded9d0,inset_-4px_-4px_9px_#ffffff]">
          ♧
        </div>

        <h2 className="mt-6 text-2xl font-bold text-[#292923]">
          Your cart is empty
        </h2>

        <p className="mt-3 text-sm text-[#8C887F]">
          Looks like you haven't added anything to your cart yet.
        </p>

        <Link
          href="/products"
          className="mt-7 inline-flex rounded-xl bg-[#292923] px-7 py-3.5 text-sm font-bold text-[#F5F1E8] transition hover:bg-[#A7835B]"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  const hasUnavailableItems = cart.items.some(
    (item) => !item.isAvailable
  );

  return (
    <div>
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="font-bold"
          >
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        {/* Cart items */}
        <section className="space-y-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#292923]">
              Cart Items
            </h2>

            <span className="text-sm text-[#8C887F]">
              {cart.itemCount}{" "}
              {cart.itemCount === 1 ? "item" : "items"}
            </span>
          </div>

          {cart.items.map((item) => (
            <CartItemCard
              key={item.id}
              item={item}
              isUpdating={updatingItemId === item.id}
              isRemoving={removingItemId === item.id}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </section>

        {/* Order summary */}
        <div className="lg:sticky lg:top-24">
          <CartSummary
            itemCount={cart.itemCount}
            subtotal={cart.subtotal}
            hasUnavailableItems={hasUnavailableItems}
          />
        </div>
      </div>
    </div>
  );
}
