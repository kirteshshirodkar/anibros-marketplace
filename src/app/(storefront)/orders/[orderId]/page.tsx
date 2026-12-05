
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Package,
  MapPin,
  ShoppingBag,
} from "lucide-react";

interface OrderDetails {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: string;
  createdAt: string;

  address: {
    fullName: string;
    phone: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };

  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPrice: string;
    status: string;
    lineTotal: string;
  }[];
}

interface OrderApiResponse {
  success: boolean;
  message?: string;
  order?: OrderDetails;
}

const formatPrice = (price: string | number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price));
};

export default function OrderConfirmationPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params.orderId;

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrder() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/orders/${encodeURIComponent(orderId)}`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const data: OrderApiResponse = await response.json();

        if (!response.ok || !data.success || !data.order) {
          throw new Error(
            data.message || "Unable to load your order."
          );
        }

        setOrder(data.order);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load order details."
        );
      } finally {
        setLoading(false);
      }
    }

    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm font-medium text-[#8C887F]">
          Loading your order...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#292923]">
          Unable to load order
        </h1>

        <p className="mt-3 text-sm text-red-600">
          {error || "Order not found."}
        </p>

        <Link
          href="/account"
          className="mt-6 inline-flex rounded-xl bg-[#292923] px-6 py-3 text-sm font-semibold text-white"
        >
          Go to My Account
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-6">
      {/* Success heading */}
      <div className="mb-10 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#E8F0E5] text-green-700">
          <CheckCircle2 size={42} strokeWidth={1.7} />
        </div>

        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#A7835B]">
          AniBros Store
        </p>

        <h1 className="mt-3 text-3xl font-bold text-[#292923] sm:text-4xl">
          Order Placed Successfully!
        </h1>

        <p className="mt-3 text-sm text-[#8C887F]">
          Thank you for shopping with AniBros. Your order has been
          received.
        </p>
      </div>

      {/* Order information */}
      <section className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-5 shadow-[5px_5px_14px_rgba(41,41,35,0.04)] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3DACA] pb-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#8C887F]">
              Order Number
            </p>

            <p className="mt-1 text-lg font-bold text-[#292923]">
              {order.orderNumber}
            </p>
          </div>

          <span className="rounded-full bg-[#F1E8DA] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[#967448]">
            {order.status}
          </span>
        </div>

        <div className="grid gap-5 py-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-[#8C887F]">Order Date</p>
            <p className="mt-1 text-sm font-semibold text-[#292923]">
              {new Date(order.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#8C887F]">
              Total Order Amount
            </p>
            <p className="mt-1 text-lg font-bold text-[#A7835B]">
              {formatPrice(order.totalAmount)}
            </p>
          </div>
        </div>
      </section>

      {/* Delivery address */}
      <section className="mt-7 rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1EDE5] text-[#A7835B]">
            <MapPin size={19} />
          </div>

          <h2 className="text-lg font-semibold text-[#292923]">
            Delivery Address
          </h2>
        </div>

        <div className="rounded-xl bg-[#FAF8F3] p-4">
          <p className="font-semibold text-[#292923]">
            {order.address.fullName}
          </p>

          <p className="mt-2 text-sm leading-6 text-[#66645D]">
            {order.address.line1}
            {order.address.line2 && (
              <>
                <br />
                {order.address.line2}
              </>
            )}
            <br />
            {order.address.city}, {order.address.state}
            <br />
            {order.address.postalCode}, {order.address.country}
          </p>

          <p className="mt-3 text-sm text-[#66645D]">
            Phone: {order.address.phone}
          </p>
        </div>
      </section>

      {/* Ordered products */}
      <section className="mt-7 rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1EDE5] text-[#A7835B]">
            <Package size={19} />
          </div>

          <h2 className="text-lg font-semibold text-[#292923]">
            Ordered Products
          </h2>
        </div>

        <div className="space-y-5">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3DACA] pb-5 last:border-0 last:pb-0"
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#292923]">
                  {item.productName}
                </p>

                <p className="mt-1 text-sm text-[#8C887F]">
                  Quantity: {item.quantity}
                </p>

                <p className="mt-1 text-xs text-[#8C887F]">
                  Item status: {item.status}
                </p>
              </div>

              <div className="text-right">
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

        <div className="mt-6 flex items-center justify-between border-t border-[#E3DACA] pt-5">
          <span className="font-semibold text-[#292923]">
            Order Total
          </span>

          <span className="text-xl font-bold text-[#A7835B]">
            {formatPrice(order.totalAmount)}
          </span>
        </div>
      </section>

      {/* Actions */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/products"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#292923] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#3A3931]"
        >
          <ShoppingBag size={17} />
          Continue Shopping
        </Link>

        <Link
          href="/account"
          className="flex flex-1 items-center justify-center rounded-xl border border-[#EAE3D7] bg-[#F5F1E8] px-6 py-4 text-sm font-semibold text-[#66645D] transition hover:bg-[#F1EDE5]"
        >
          View My Account
        </Link>
      </div>
    </div>
  );
}
