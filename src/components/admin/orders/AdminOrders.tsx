"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ShoppingBag } from "lucide-react";

import OrderToolbar from "./OrderToolbar";
import OrderTable from "./OrderTable";
import OrderPagination from "./OrderPagination";
import OrderDetailsDialog from "./OrderDetailsDialog";
import type { AdminOrder } from "./OrderRow";

interface Pagination {
  page: number;
  limit: number;
  totalOrders: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

const initialPagination: Pagination = {
  page: 1,
  limit: 10,
  totalOrders: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [pagination, setPagination] =
    useState<Pagination>(initialPagination);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [selectedOrder, setSelectedOrder] =
    useState<AdminOrder | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const fetchOrders = useCallback(
    async (page: number, limit: number) => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        if (status) {
          params.set("status", status);
        }

        const response = await fetch(
          `/api/admin/orders?${params.toString()}`,
          { cache: "no-store" },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch orders");
        }

        setOrders(Array.isArray(result.data) ? result.data : []);
        setPagination(result.pagination ?? initialPagination);
      } catch (err) {
        console.error("Fetch admin orders error:", err);
        setOrders([]);
        setError(
          err instanceof Error ? err.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, status],
  );

  // Reset to first page when filters change
  useEffect(() => {
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [debouncedSearch, status]);

  useEffect(() => {
    fetchOrders(pagination.page, pagination.limit);
  }, [fetchOrders, pagination.page, pagination.limit]);

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const handleLimitChange = (limit: number) => {
    setPagination((prev) => ({
      ...prev,
      page: 1,
      limit,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-gray-700" />
            <h1 className="text-2xl font-bold text-gray-900">
              All Orders
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            View and track all customer orders across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders(pagination.page, pagination.limit)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Order count */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <p className="text-sm text-gray-500">Total Orders</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">
          {pagination.totalOrders.toLocaleString("en-IN")}
        </p>
      </div>

      {/* Toolbar */}
      <OrderToolbar
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => fetchOrders(pagination.page, pagination.limit)}
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Table */}
      <OrderTable
        orders={orders}
        loading={loading}
        onView={setSelectedOrder}
      />

      {/* Pagination */}
      {!loading && !error && (
        <OrderPagination
          page={pagination.page}
          limit={pagination.limit}
          totalOrders={pagination.totalOrders}
          totalPages={pagination.totalPages}
          hasNextPage={pagination.hasNextPage}
          hasPreviousPage={pagination.hasPreviousPage}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
      )}

      {/* Details dialog */}
      <OrderDetailsDialog
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}