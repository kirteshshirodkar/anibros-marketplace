"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, LoaderCircle, PackageSearch, RefreshCw } from "lucide-react";
import OrderCard from "./OrderCard";
import type {
  CustomerOrder,
  CustomerOrdersApiResponse,
} from "@/types/order";

export default function CustomerOrderHistory() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/orders", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data: CustomerOrdersApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load your orders.");
      }

      setOrders(data.orders ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (loading) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-[#8C887F]">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#A7835B]" />
        <p className="text-sm">Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle className="mx-auto h-9 w-9 text-red-500" />
        <h2 className="mt-3 text-lg font-semibold text-[#292923]">
          Unable to load orders
        </h2>
        <p className="mt-2 text-sm text-[#8C887F]">{error}</p>

        <button
          type="button"
          onClick={fetchOrders}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#292923] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#45453D]"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] px-6 py-14 text-center shadow-[6px_6px_14px_#ded8ce,-6px_-6px_14px_#ffffff]">
        <PackageSearch className="mx-auto h-12 w-12 text-[#A7835B]" />
        <h2 className="mt-4 text-xl font-semibold text-[#292923]">
          No orders yet
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#8C887F]">
          Your order history will appear here once you place your first order.
        </p>

        <Link
          href="/products"
          className="mt-6 inline-flex rounded-xl bg-[#292923] px-6 py-3 text-sm font-medium text-[#F5F1E8] transition hover:bg-[#45453D]"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#8C887F]">
          {orders.length} {orders.length === 1 ? "order" : "orders"} found
        </p>

        <button
          type="button"
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#8C887F] transition hover:text-[#292923]"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}