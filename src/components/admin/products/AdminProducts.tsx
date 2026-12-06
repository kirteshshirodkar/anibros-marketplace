
"use client";

import { useCallback, useEffect, useState } from "react";

import ProductStats from "./ProductStats";
import ProductToolbar from "./ProductToolbar";
import ProductTable from "./ProductTable";
import ProductPagination from "./ProductPagination";
import ProductStatusDialog from "./ProductStatusDialog";

import type { Product } from "./ProductRow";

interface ProductStatistics {
  totalProducts: number;
  activeProducts: number;
  productsOnHold: number;
}

interface Pagination {
  page: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

const initialStatistics: ProductStatistics = {
  totalProducts: 0,
  activeProducts: 0,
  productsOnHold: 0,
};

const initialPagination: Pagination = {
  page: 1,
  limit: 10,
  totalProducts: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [statistics, setStatistics] =
    useState(initialStatistics);
  const [pagination, setPagination] =
    useState(initialPagination);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Debounce product search.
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

  // Fetch product statistics.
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
          result.message || "Failed to fetch product statistics",
        );
      }

      setStatistics({
        totalProducts: result.statistics.totalProducts,
        activeProducts: result.statistics.activeProducts,
        productsOnHold: result.statistics.productsOnHold,
      });
    } catch (error) {
      console.error("Product statistics error:", error);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch products with search, status, and pagination.
  const fetchProducts = useCallback(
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
          `/api/admin/products?${params.toString()}`,
          {
            credentials: "include",
            cache: "no-store",
            signal,
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch products",
          );
        }

        setProducts(
          Array.isArray(result.data) ? result.data : [],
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

        setProducts([]);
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
    ],
  );

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts(controller.signal);

    return () => controller.abort();
  }, [fetchProducts]);

  // Place product on hold or restore it.
  async function handleStatusUpdate() {
    if (!selectedProduct) return;

    const nextStatus =
      selectedProduct.status === "ACTIVE"
        ? "ON_HOLD"
        : "ACTIVE";

    try {
      setUpdating(true);
      setMessage(null);
      setError(null);

      const response = await fetch(
        `/api/admin/products/${selectedProduct.id}/status`,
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
          result.message || "Failed to update product",
        );
      }

      setMessage(
        nextStatus === "ON_HOLD"
          ? "Product placed on hold successfully."
          : "Product restored successfully.",
      );

      setSelectedProduct(null);

      await Promise.all([
        fetchProducts(),
        fetchStatistics(),
      ]);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update product",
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
          Product Moderation
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Review products and manage their availability on the platform.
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
        <ProductStats
          totalProducts={statistics.totalProducts}
          activeProducts={statistics.activeProducts}
          productsOnHold={statistics.productsOnHold}
        />
      )}

      <ProductToolbar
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

      <ProductTable
        products={products}
        loading={loading}
        onStatusChange={setSelectedProduct}
      />

      <ProductPagination
        page={pagination.page}
        limit={pagination.limit}
        totalProducts={pagination.totalProducts}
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

      <ProductStatusDialog
        product={selectedProduct}
        loading={updating}
        onClose={() => {
          if (!updating) {
            setSelectedProduct(null);
          }
        }}
        onConfirm={handleStatusUpdate}
      />
    </div>
  );
}
