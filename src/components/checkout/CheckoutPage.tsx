"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Plus, ShoppingBag, Truck } from "lucide-react";

import AddressForm from "./AddressForm";
import type { Address, AddressApiResponse } from "@/types/address";
import type { CartApiResponse, CartData } from "@/types/cart";

const formatPrice = (price: string | number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price));
};

export default function CheckoutPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [cart, setCart] = useState<CartData | null>(null);

  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [error, setError] = useState("");
  const [addressMessage, setAddressMessage] = useState("");

  const router = useRouter();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  useEffect(() => {
    async function loadCheckoutData() {
      try {
        setLoading(true);
        setError("");

        const [cartResponse, addressResponse] = await Promise.all([
          fetch("/api/cart", {
            credentials: "include",
            cache: "no-store",
          }),
          fetch("/api/addresses", {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        const cartData: CartApiResponse = await cartResponse.json();
        const addressData: AddressApiResponse = await addressResponse.json();

        if (!cartResponse.ok || !cartData.success || !cartData.cart) {
          throw new Error(cartData.message || "Unable to load your cart.");
        }

        if (!addressResponse.ok || !addressData.success) {
          throw new Error(
            addressData.message || "Unable to load your addresses.",
          );
        }

        const savedAddresses = addressData.addresses ?? [];

        setCart(cartData.cart);
        setAddresses(savedAddresses);

        const defaultAddress = savedAddresses.find(
          (address) => address.isDefault,
        );

        setSelectedAddressId(defaultAddress?.id ?? savedAddresses[0]?.id ?? "");

        if (savedAddresses.length === 0) {
          setShowAddressForm(true);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load checkout details.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadCheckoutData();
  }, []);

  async function handleAddAddress(
    addressInput: Record<string, string | boolean>,
  ) {
    try {
      setSavingAddress(true);
      setAddressMessage("");
      setError("");

      const response = await fetch("/api/addresses", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(addressInput),
      });

      const data: AddressApiResponse = await response.json();

      if (!response.ok || !data.success || !data.address) {
        throw new Error(data.message || "Unable to save address.");
      }

      const newAddress = data.address;

      setAddresses((previous) => {
        const updated = newAddress.isDefault
          ? previous.map((address) => ({
              ...address,
              isDefault: false,
            }))
          : previous;

        return [...updated, newAddress];
      });

      setSelectedAddressId(newAddress.id);
      setShowAddressForm(false);
      setAddressMessage("Delivery address saved successfully.");
    } catch (err) {
      setAddressMessage(
        err instanceof Error ? err.message : "Unable to save address.",
      );
    } finally {
      setSavingAddress(false);
    }
  }

  async function handlePlaceOrder() {
    if (!selectedAddressId || isPlacingOrder) {
      return;
    }

    if (cart?.items.some((item) => !item.isAvailable)) {
      setError(
        "Please remove or update unavailable products before placing your order.",
      );
      return;
    }

    try {
      setIsPlacingOrder(true);
      setError("");

      const response = await fetch("/api/orders", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          addressId: selectedAddressId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.order?.id) {
        throw new Error(data.message || "Unable to place your order.");
      }

      router.push(`/orders/${data.order.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to place your order. Please try again.",
      );
    } finally {
      setIsPlacingOrder(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm font-medium text-[#8C887F]">
          Loading checkout...
        </p>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <p className="mb-5 text-sm text-red-600">{error}</p>
        <Link
          href="/cart"
          className="inline-flex rounded-xl bg-[#292923] px-6 py-3 text-sm font-semibold text-white"
        >
          Return to Cart
        </Link>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F1E8] text-[#A7835B]">
          <ShoppingBag size={28} />
        </div>

        <h2 className="text-2xl font-bold text-[#292923]">
          Your cart is empty
        </h2>

        <p className="mt-2 text-sm text-[#8C887F]">
          Add some products before proceeding to checkout.
        </p>

        <Link
          href="/products"
          className="mt-6 inline-flex rounded-xl bg-[#292923] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3A3931]"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  const selectedAddress = addresses.find(
    (address) => address.id === selectedAddressId,
  );

  const hasUnavailableItems = cart.items.some((item) => !item.isAvailable);

  const canProceed =
    Boolean(selectedAddress) && !hasUnavailableItems && cart.items.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">
      {/* Page heading */}
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#A7835B]">
          AniBros Store
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#292923] sm:text-4xl">
          Checkout
        </h1>

        <p className="mt-2 text-sm text-[#8C887F]">
          Review your order and choose where it should be delivered.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        {/* Left column */}
        <div className="space-y-8">
          {/* Delivery address */}
          <section className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-5 shadow-[5px_5px_14px_rgba(41,41,35,0.04)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1EDE5] text-[#A7835B] shadow-[inset_2px_2px_5px_#dedbd3,inset_-2px_-2px_5px_#ffffff]">
                  <MapPin size={19} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-[#292923]">
                    Delivery Address
                  </h2>
                  <p className="text-xs text-[#8C887F]">
                    Select where your order should be delivered.
                  </p>
                </div>
              </div>

              {!showAddressForm && (
                <button
                  type="button"
                  onClick={() => {
                    setAddressMessage("");
                    setShowAddressForm(true);
                  }}
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#A7835B] transition hover:text-[#856744]"
                >
                  <Plus size={17} />
                  Add New Address
                </button>
              )}
            </div>

            {addresses.length > 0 ? (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {addresses.map((address) => {
                  const selected = selectedAddressId === address.id;

                  return (
                    <label
                      key={address.id}
                      className={`relative cursor-pointer rounded-xl border p-4 transition ${
                        selected
                          ? "border-[#A7835B] bg-white shadow-[0_3px_12px_rgba(167,131,91,0.10)]"
                          : "border-[#EAE3D7] bg-[#FAF8F3] hover:border-[#C8B69C]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="deliveryAddress"
                          value={address.id}
                          checked={selected}
                          onChange={() => setSelectedAddressId(address.id)}
                          className="mt-1 h-4 w-4 accent-[#A7835B]"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[#292923]">
                              {address.fullName}
                            </p>

                            {address.isDefault && (
                              <span className="rounded-full bg-[#F1E8DA] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#967448]">
                                Default
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-sm leading-6 text-[#66645D]">
                            {address.line1}
                            {address.line2 && (
                              <>
                                <br />
                                {address.line2}
                              </>
                            )}
                            <br />
                            {address.city}, {address.state}
                            <br />
                            {address.postalCode}, {address.country}
                          </p>

                          <p className="mt-3 text-sm font-medium text-[#45443E]">
                            Phone: {address.phone}
                          </p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="mt-6 rounded-xl bg-[#FAF8F3] p-4 text-sm text-[#8C887F]">
                You haven't saved any delivery addresses yet.
              </p>
            )}

            {addressMessage && (
              <p
                className={`mt-4 text-sm ${
                  addressMessage.includes("successfully")
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {addressMessage}
              </p>
            )}

            {showAddressForm && (
              <AddressForm
                onCancel={() => {
                  setShowAddressForm(false);
                  setAddressMessage("");
                }}
                onSubmit={handleAddAddress}
                isSaving={savingAddress}
              />
            )}
          </section>

          {/* Order review */}
          <section className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-5 shadow-[5px_5px_14px_rgba(41,41,35,0.04)] sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1EDE5] text-[#A7835B] shadow-[inset_2px_2px_5px_#dedbd3,inset_-2px_-2px_5px_#ffffff]">
                <ShoppingBag size={19} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[#292923]">
                  Order Review
                </h2>
                <p className="text-xs text-[#8C887F]">
                  {cart.itemCount} item(s) in your cart
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 border-b border-[#EAE3D7] pb-5 last:border-0 last:pb-0"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#EAE3D7] bg-[#FAF8F3]">
                    {item.product.image?.url ? (
                      <Image
                        src={item.product.image.url}
                        alt={item.product.image.alt || item.product.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#A7835B]">
                        <ShoppingBag size={24} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="font-semibold text-[#292923] transition hover:text-[#A7835B]"
                    >
                      {item.product.name}
                    </Link>

                    <p className="mt-1 text-xs text-[#8C887F]">
                      Store: {item.product.store}
                    </p>

                    {item.variant && (
                      <p className="mt-1 text-xs text-[#8C887F]">
                        {item.variant.name}: {item.variant.value}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-[#66645D]">
                      Quantity: {item.quantity}
                    </p>

                    {!item.isAvailable && (
                      <p className="mt-2 text-xs font-medium text-red-600">
                        This item is currently unavailable or has insufficient
                        stock.
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-[#292923]">
                      {formatPrice(item.lineTotal)}
                    </p>
                    <p className="mt-1 text-xs text-[#8C887F]">
                      {formatPrice(item.unitPrice)} each
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/cart"
              className="mt-6 inline-flex text-sm font-semibold text-[#A7835B] transition hover:text-[#856744]"
            >
              Edit Cart →
            </Link>
          </section>
        </div>

        {/* Right column: order summary */}
        <aside className="lg:sticky lg:top-28">
          <div className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-6 shadow-[5px_5px_14px_rgba(41,41,35,0.05)]">
            <h2 className="text-xl font-bold text-[#292923]">Order Summary</h2>

            <div className="mt-6 space-y-4">
              <div className="flex justify-between gap-4 text-sm text-[#66645D]">
                <span>Items ({cart.itemCount})</span>
                <span className="font-medium text-[#292923]">
                  {formatPrice(cart.subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 text-sm text-[#66645D]">
                <span className="flex items-center gap-2">
                  <Truck size={16} />
                  Delivery
                </span>
                <span className="text-right text-xs text-[#8C887F]">
                  Calculated at order placement
                </span>
              </div>

              <div className="border-t border-[#E3DACA] pt-4">
                <div className="flex justify-between gap-4">
                  <span className="font-semibold text-[#292923]">Subtotal</span>
                  <span className="text-lg font-bold text-[#292923]">
                    {formatPrice(cart.subtotal)}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-5 text-[#8C887F]">
                  Delivery charges and the final payable amount will be
                  calculated before the order is placed.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={!canProceed || isPlacingOrder}
              className="mt-7 w-full rounded-xl bg-[#292923] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#3A3931] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPlacingOrder ? "Placing Order..." : "Place Order"}
            </button>

            {!selectedAddress && (
              <p className="mt-3 text-center text-xs text-red-600">
                Please add and select a delivery address.
              </p>
            )}

            {hasUnavailableItems && (
              <p className="mt-3 text-center text-xs text-red-600">
                Remove or update unavailable items before placing your order.
              </p>
            )}

            <Link
              href="/cart"
              className="mt-5 block text-center text-sm font-medium text-[#A7835B] hover:text-[#856744]"
            >
              Return to Cart
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
