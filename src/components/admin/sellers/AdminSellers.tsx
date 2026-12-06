
"use client";

import { useCallback, useEffect, useState } from "react";

import SellerStats from "./SellerStats";
import SellerToolbar from "./SellerToolbar";
import SellerTable from "./SellerTable";
import SellerPagination from "./SellerPagination";
import SellerStatusDialog from "./SellerStatusDialog";

import type { Seller } from "./SellerRow";

interface SellerStatistics {
  totalSellers: number;
  activeSellers: number;
  suspendedSellers: number;
}

interface Pagination {
  page: number;
  limit: number;
  totalSellers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

const initialStatistics: SellerStatistics = {
  totalSellers: 0,
  activeSellers: 0,
  suspendedSellers: 0,
};

const initialPagination: Pagination = {
  page: 1,
  limit: 10,
  totalSellers: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export default function AdminSellers() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [statistics, setStatistics] =
    useState(initialStatistics);
  const [pagination, setPagination] =
    useState(initialPagination);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] = useState("");
  const [storeStatus, setStoreStatus] = useState("");
  const [plan, setPlan] = useState("");

  const [selectedSeller, setSelectedSeller] =
    useState<Seller | null>(null);

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Debounce search input.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());

      setPagination((previous) => ({
        ...previous,
        page: 1,
      }));
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch seller statistics from the dashboard API.
  const fetchStatistics = useCallback(async () => {
    try {
      setStatsLoading(true);

      const response = await fetch("/api/admin/dashboard", {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch seller statistics",
        );
      }

      setStatistics({
        totalSellers: result.statistics.totalSellers,
        activeSellers: result.statistics.activeSellers,
        suspendedSellers: result.statistics.suspendedSellers,
      });
    } catch (error) {
      console.error("Seller statistics error:", error);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch sellers with search, filters, and pagination.
  const fetchSellers = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          page: String(pagination.page),
          limit: String(pagination.limit),
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        if (status) {
          params.set("status", status);
        }

        if (storeStatus) {
          params.set("storeStatus", storeStatus);
        }

        if (plan) {
          params.set("plan", plan);
        }

        const response = await fetch(
          `/api/admin/sellers?${params.toString()}`,
          {
            credentials: "include",
            cache: "no-store",
            signal,
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch sellers",
          );
        }

        // The seller API returns `sellers`, not `data`.
        setSellers(
          Array.isArray(result.sellers) ? result.sellers : [],
        );

        if (result.pagination) {
          setPagination(result.pagination);
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.name === "AbortError"
        ) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong",
        );

        setSellers([]);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [
      pagination.page,
      pagination.limit,
      debouncedSearch,
      status,
      storeStatus,
      plan,
    ],
  );

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  useEffect(() => {
    const controller = new AbortController();

    fetchSellers(controller.signal);

    return () => controller.abort();
  }, [fetchSellers]);

  // Suspend or restore seller and associated store.
  async function handleStatusUpdate() {
    if (!selectedSeller) return;

    const nextStatus =
      selectedSeller.status === "ACTIVE"
        ? "SUSPENDED"
        : "ACTIVE";

    try {
      setUpdating(true);
      setMessage(null);
      setError(null);

      const response = await fetch(
        `/api/admin/sellers/${selectedSeller.id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: nextStatus,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update seller",
        );
      }

      setMessage(
        nextStatus === "SUSPENDED"
          ? "Seller and store suspended successfully."
          : "Seller and store restored successfully.",
      );

      setSelectedSeller(null);

      await Promise.all([
        fetchSellers(),
        fetchStatistics(),
      ]);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update seller",
      );
    } finally {
      setUpdating(false);
    }
  }

  function handleClearFilters() {
    setSearch("");
    setStatus("");
    setStoreStatus("");
    setPlan("");

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  }

  function updateFilter(
    setter: (value: string) => void,
    value: string,
  ) {
    setter(value);
    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Seller Management
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View, search, and manage seller accounts and stores.
        </p>
      </div>

      {message && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {statsLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl border border-gray-200 bg-white"
            />
          ))}
        </div>
      ) : (
        <SellerStats
          totalSellers={statistics.totalSellers}
          activeSellers={statistics.activeSellers}
          suspendedSellers={statistics.suspendedSellers}
        />
      )}

      <SellerToolbar
        search={search}
        status={status}
        storeStatus={storeStatus}
        plan={plan}
        onSearchChange={setSearch}
        onStatusChange={(value) =>
          updateFilter(setStatus, value)
        }
        onStoreStatusChange={(value) =>
          updateFilter(setStoreStatus, value)
        }
        onPlanChange={(value) =>
          updateFilter(setPlan, value)
        }
        onClear={handleClearFilters}
      />

      <SellerTable
        sellers={sellers}
        loading={loading}
        onStatusChange={setSelectedSeller}
      />

      <SellerPagination
        page={pagination.page}
        limit={pagination.limit}
        totalSellers={pagination.totalSellers}
        totalPages={pagination.totalPages}
        hasNextPage={pagination.hasNextPage}
        hasPreviousPage={pagination.hasPreviousPage}
        onPageChange={(page) =>
          setPagination((previous) => ({
            ...previous,
            page,
          }))
        }
        onLimitChange={(limit) =>
          setPagination((previous) => ({
            ...previous,
            page: 1,
            limit,
          }))
        }
      />

      <SellerStatusDialog
        seller={selectedSeller}
        loading={updating}
        onClose={() => {
          if (!updating) {
            setSelectedSeller(null);
          }
        }}
        onConfirm={handleStatusUpdate}
      />
    </div>
  );
}
