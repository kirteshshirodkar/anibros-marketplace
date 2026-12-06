
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from "lucide-react";

import OrderStats from "./OrderStats";
import OrderToolbar from "./OrderToolbar";
import OrderTable from "./OrderTable";
import OrderPagination from "./OrderPagination";
import OrderDetailsDialog from "./OrderDetailsDialog";
import UpdateOrderStatusDialog from "./UpdateOrderStatusDialog";

import type {
  OrderItemStatus,
  SellerOrder,
  SellerOrderDetails,
  SellerOrderFilters,
  SellerOrderPagination,
  SellerOrderStats,
  SellerOrdersResponse,
  UpdateSellerOrderStatusResponse,
} from "@/types/seller-order";

const initialStats: SellerOrderStats = {
  totalOrders: 0,
  pendingOrders: 0,
  processingOrders: 0,
  shippedOrders: 0,
  deliveredOrders: 0,
  cancelledOrders: 0,
  mixedOrders: 0,
};

const initialPagination: SellerOrderPagination = {
  currentPage: 1,
  pageSize: 10,
  totalOrders: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export default function SellerOrders() {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [stats, setStats] = useState<SellerOrderStats>(initialStats);
  const [pagination, setPagination] =
    useState<SellerOrderPagination>(initialPagination);

  const [filters, setFilters] = useState<SellerOrderFilters>({
    search: "",
    status: "",
  });

  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [selectedOrder, setSelectedOrder] =
    useState<SellerOrder | null>(null);

  const [detailsOrder, setDetailsOrder] =
    useState<SellerOrder | null>(null);

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch seller orders
  const fetchOrders = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
        });

        if (filters.search.trim()) {
          params.set("search", filters.search.trim());
        }

        if (filters.status) {
          params.set("status", filters.status);
        }

        const response = await fetch(
          `/api/seller/orders?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data: SellerOrdersResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to fetch orders."
          );
        }

        setOrders(data.orders);
        setStats(data.stats);
        setPagination(data.pagination);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while fetching orders."
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [page, filters.search, filters.status]
  );

  // Debounce search and fetch when filters or page change
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchOrders();
    }, filters.search.trim() ? 400 : 0);

    return () => clearTimeout(timeout);
  }, [fetchOrders]);

  // Search handler
  const handleSearchChange = (value: string) => {
    setFilters((prev) => ({
      ...prev,
      search: value,
    }));

    setPage(1);
    setSuccessMessage("");
  };

  // Status filter handler
  const handleStatusChange = (value: OrderItemStatus | "") => {
    setFilters((prev) => ({
      ...prev,
      status: value,
    }));

    setPage(1);
    setSuccessMessage("");
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilters({
      search: "",
      status: "",
    });

    setPage(1);
  };

  // Pagination
  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
  };

  // Refresh
  const handleRefresh = () => {
    fetchOrders(true);
  };

  // Open order details
  const handleViewDetails = async (order: SellerOrder) => {
    try {
      setError("");
      setSuccessMessage("");

      const response = await fetch(
        `/api/seller/orders/${order.id}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data: {
        success: boolean;
        order: SellerOrderDetails;
        message?: string;
      } = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load order details."
        );
      }

      // The details API may not include itemCount.
      // Calculate it from the seller's order items.
      const detailedOrder: SellerOrder = {
        ...data.order,
        itemCount: data.order.items.reduce(
          (total, item) => total + item.quantity,
          0
        ),
      };

      setDetailsOrder(detailedOrder);
      setIsDetailsOpen(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load order details."
      );
    }
  };

  // Close details dialog
  const handleCloseDetails = () => {
    setIsDetailsOpen(false);
    setDetailsOrder(null);
  };

  // Open status update dialog
  const handleManageStatus = (order: SellerOrder) => {
    setSelectedOrder(order);
    setIsStatusDialogOpen(true);
    setError("");
    setSuccessMessage("");
  };

  // Close status update dialog
  const handleCloseStatusDialog = () => {
    if (isUpdating) return;

    setIsStatusDialogOpen(false);
    setSelectedOrder(null);
  };

  // Update individual seller order item status
  const handleStatusUpdate = async (
    orderItemId: string,
    status: OrderItemStatus
  ) => {
    try {
      setIsUpdating(true);
      setError("");
      setSuccessMessage("");

      const response = await fetch(
        `/api/seller/orders/items/${orderItemId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data: UpdateSellerOrderStatusResponse =
        await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update order status."
        );
      }

      setSuccessMessage(
        data.message || "Order status updated successfully."
      );

      setIsStatusDialogOpen(false);
      setSelectedOrder(null);

      // Refresh orders and statistics after a successful update.
      await fetchOrders(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update order status."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#292923]">
            Orders
          </h1>
          <p className="mt-1 text-sm text-[#77756D]">
            Manage customer orders and update their fulfillment status.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading || isRefreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8D3C8] bg-[#F3F0E8] px-4 py-2.5 text-sm font-medium text-[#292923] transition hover:bg-[#EAE7DF] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRefreshing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh
        </button>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Order statistics */}
      <OrderStats
        stats={stats}
        isLoading={isLoading}
      />

      {/* Search and filters */}
      <OrderToolbar
        filters={filters}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onClearFilters={handleClearFilters}
      />

      {/* Orders table */}
      <OrderTable
        orders={orders}
        isLoading={isLoading}
        onViewDetails={handleViewDetails}
        onManageStatus={handleManageStatus}
        onRefresh={handleRefresh}
      />

      {/* Pagination */}
      {!isLoading && orders.length > 0 && (
        <OrderPagination
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      )}

      {/* Order details dialog */}
      <OrderDetailsDialog
        order={detailsOrder}
        isOpen={isDetailsOpen}
        onClose={handleCloseDetails}
      />

      {/* Update status dialog */}
      <UpdateOrderStatusDialog
        order={selectedOrder}
        isOpen={isStatusDialogOpen}
        isUpdating={isUpdating}
        onClose={handleCloseStatusDialog}
        onSubmit={handleStatusUpdate}
      />
    </div>
  );
}
