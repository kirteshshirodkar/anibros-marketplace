"use client";

import { useCallback, useEffect, useState } from "react";

import CustomerStats from "./CustomerStats";
import CustomerToolbar from "./CustomerToolbar";
import CustomerTable from "./CustomerTable";
import CustomerPagination from "./CustomerPagination";
import CustomerStatusDialog from "./CustomerStatusDialog";

import type { Customer } from "./CustomerRow";

interface CustomerStatistics {
  totalCustomers: number;
  activeCustomers: number;
  suspendedCustomers: number;
}

interface Pagination {
  page: number;
  limit: number;
  totalCustomers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

const initialStatistics: CustomerStatistics = {
  totalCustomers: 0,
  activeCustomers: 0,
  suspendedCustomers: 0,
};

const initialPagination: Pagination = {
  page: 1,
  limit: 10,
  totalCustomers: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [statistics, setStatistics] = useState(initialStatistics);

  const [pagination, setPagination] = useState(initialPagination);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Debounce customer search.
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

  // Fetch customer statistics.
  const fetchStatistics = useCallback(async () => {
    try {
      setStatsLoading(true);

      const response = await fetch("/api/admin/dashboard", {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch statistics");
      }

      setStatistics({
        totalCustomers: result.statistics.totalCustomers,
        activeCustomers: result.statistics.activeCustomers,
        suspendedCustomers: result.statistics.suspendedCustomers,
      });
    } catch (error) {
      console.error("Customer statistics error:", error);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch customer listing.
  const fetchCustomers = useCallback(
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

        const response = await fetch(
          `/api/admin/customers?${params.toString()}`,
          {
            credentials: "include",
            cache: "no-store",
            signal,
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch customers");
        }

        setCustomers(Array.isArray(result.data) ? result.data : []);

        setPagination(result.pagination);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setError(
          error instanceof Error ? error.message : "Something went wrong",
        );

        setCustomers([]);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [pagination.page, pagination.limit, debouncedSearch, status],
  );

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  useEffect(() => {
    const controller = new AbortController();

    fetchCustomers(controller.signal);

    return () => controller.abort();
  }, [fetchCustomers]);

  // Suspend or restore customer.
  async function handleStatusUpdate() {
    if (!selectedCustomer) return;

    const nextStatus =
      selectedCustomer.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";

    try {
      setUpdating(true);
      setMessage(null);
      setError(null);

      const response = await fetch(
        `/api/admin/customers/${selectedCustomer.id}/status`,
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
        throw new Error(result.message || "Failed to update customer");
      }

      setMessage(
        nextStatus === "SUSPENDED"
          ? "Customer suspended successfully."
          : "Customer restored successfully.",
      );

      setSelectedCustomer(null);

      await Promise.all([fetchCustomers(), fetchStatistics()]);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to update customer",
      );
    } finally {
      setUpdating(false);
    }
  }

  function handleClearFilters() {
    setSearch("");
    setStatus("");
    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Customer Management
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View, search, and manage customer accounts.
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
        <CustomerStats
          totalCustomers={statistics.totalCustomers}
          activeCustomers={statistics.activeCustomers}
          suspendedCustomers={statistics.suspendedCustomers}
        />
      )}

      <CustomerToolbar
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={(value) => {
          setStatus(value);
          setPagination((previous) => ({
            ...previous,
            page: 1,
          }));
        }}
        onClear={handleClearFilters}
      />

      <CustomerTable
        customers={customers}
        loading={loading}
        onStatusChange={setSelectedCustomer}
      />

      <CustomerPagination
        page={pagination.page}
        limit={pagination.limit}
        totalCustomers={pagination.totalCustomers}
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

      <CustomerStatusDialog
        customer={selectedCustomer}
        loading={updating}
        onClose={() => {
          if (!updating) setSelectedCustomer(null);
        }}
        onConfirm={handleStatusUpdate}
      />
    </div>
  );
}
