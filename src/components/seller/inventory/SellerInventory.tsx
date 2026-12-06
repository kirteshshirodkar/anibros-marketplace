
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Boxes,
  Loader2,
  RefreshCw,
} from "lucide-react";

import InventoryStats from "./InventoryStats";
import InventoryToolbar from "./InventoryToolbar";
import InventoryTable from "./InventoryTable";
import InventoryPagination from "./InventoryPagination";
import StockUpdateDialog from "./StockUpdateDialog";

import type {
  InventoryCategory,
  InventoryFiltersState,
  InventoryPagination as InventoryPaginationType,
  InventoryProduct,
  InventoryStats as InventoryStatsType,
  InventoryStockStatus,
  SellerInventoryResponse,
  UpdateInventoryInput,
} from "@/types/seller-inventory";

const INITIAL_FILTERS: InventoryFiltersState = {
  search: "",
  categoryId: "",
  stockStatus: "",
};

const INITIAL_STATS: InventoryStatsType = {
  totalProducts: 0,
  inStock: 0,
  lowStock: 0,
  outOfStock: 0,
  totalUnits: 0,
};

const INITIAL_PAGINATION: InventoryPaginationType = {
  currentPage: 1,
  pageSize: 10,
  totalProducts: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export default function SellerInventory() {
  const [inventory, setInventory] = useState<InventoryProduct[]>([]);
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [stats, setStats] = useState<InventoryStatsType>(INITIAL_STATS);
  const [pagination, setPagination] =
    useState<InventoryPaginationType>(INITIAL_PAGINATION);

  const [filters, setFilters] =
    useState<InventoryFiltersState>(INITIAL_FILTERS);

  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<InventoryProduct | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoriesError, setCategoriesError] = useState("");

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [filters.search]);

  // Reset pagination when filters change
  useEffect(() => {
    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
  }, [debouncedSearch, filters.categoryId, filters.stockStatus]);

  // Fetch categories
  useEffect(() => {
    const controller = new AbortController();

    async function fetchCategories() {
      setIsCategoriesLoading(true);
      setCategoriesError("");

      try {
        const response = await fetch("/api/seller/categories", {
          method: "GET",
          credentials: "include",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load categories.");
        }

        setCategories(data.categories ?? []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setCategoriesError(
          err instanceof Error
            ? err.message
            : "Unable to load categories."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsCategoriesLoading(false);
        }
      }
    }

    fetchCategories();

    return () => controller.abort();
  }, []);

  // Fetch inventory
  const fetchInventory = useCallback(
    async (signal?: AbortSignal) => {
      setIsLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(pagination.currentPage),
          limit: String(pagination.pageSize),
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        if (filters.categoryId) {
          params.set("categoryId", filters.categoryId);
        }

        if (filters.stockStatus) {
          params.set("stockStatus", filters.stockStatus);
        }

        const response = await fetch(
          `/api/seller/inventory?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            signal,
          }
        );

        const data: SellerInventoryResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load inventory.");
        }

        setInventory(data.inventory ?? []);
        setStats(data.stats ?? INITIAL_STATS);
        setPagination(data.pagination ?? INITIAL_PAGINATION);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load inventory. Please try again."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [
      pagination.currentPage,
      pagination.pageSize,
      debouncedSearch,
      filters.categoryId,
      filters.stockStatus,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchInventory(controller.signal);

    return () => controller.abort();
  }, [fetchInventory]);

  // Search handler
  const handleSearchChange = (value: string) => {
    setFilters((previous) => ({
      ...previous,
      search: value,
    }));
  };

  // Category handler
  const handleCategoryChange = (value: string) => {
    setFilters((previous) => ({
      ...previous,
      categoryId: value,
    }));
  };

  // Stock status handler
  const handleStockStatusChange = (
    value: InventoryStockStatus | ""
  ) => {
    setFilters((previous) => ({
      ...previous,
      stockStatus: value,
    }));
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  // Pagination handler
  const handlePageChange = (page: number) => {
    setPagination((previous) => ({
      ...previous,
      currentPage: page,
    }));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Open stock dialog
  const handleManageStock = (product: InventoryProduct) => {
    setSelectedProduct(product);
    setIsDialogOpen(true);
  };

  // Close stock dialog
  const handleCloseDialog = () => {
    if (isUpdating) return;

    setIsDialogOpen(false);
    setSelectedProduct(null);
  };

  // Update stock
  const handleUpdateStock = async (
    productId: string,
    updateData: UpdateInventoryInput
  ) => {
    setIsUpdating(true);

    try {
      const response = await fetch(
        `/api/seller/inventory/${productId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updateData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update stock.");
      }

      setIsDialogOpen(false);
      setSelectedProduct(null);

      // Refresh inventory and statistics
      await fetchInventory();
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1E8D9] shadow-[3px_3px_8px_#d8d5ce,-3px_-3px_8px_#ffffff]">
              <Boxes size={23} className="text-[#8B704B]" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#292923]">
                Inventory
              </h1>
              <p className="mt-1 text-sm text-[#777368]">
                Monitor and manage your product stock.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchInventory()}
          disabled={isLoading}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D8D4CA] bg-[#EAE7DF] px-4 text-sm font-semibold text-[#625D52] shadow-[3px_3px_8px_#d8d5ce,-3px_-3px_8px_#ffffff] transition hover:bg-[#F3F0E8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <InventoryStats stats={stats} />

      {/* Toolbar */}
      <InventoryToolbar
        filters={filters}
        categories={categories}
        onSearchChange={handleSearchChange}
        onCategoryChange={handleCategoryChange}
        onStockStatusChange={handleStockStatusChange}
        onClearFilters={handleClearFilters}
      />

      {/* Category loading/error */}
      {categoriesError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          <AlertCircle size={17} />
          {categoriesError}
        </div>
      )}

      {isCategoriesLoading && (
        <p className="text-xs text-[#918B7E]">
          Loading categories...
        </p>
      )}

      {/* Inventory content */}
      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
          <AlertCircle
            size={28}
            className="mx-auto text-red-600"
          />

          <h3 className="mt-3 font-semibold text-red-800">
            Unable to load inventory
          </h3>

          <p className="mt-1 text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => fetchInventory()}
            className="mt-5 rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
          >
            Try Again
          </button>
        </div>
      ) : isLoading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-white/60 bg-[#EAE7DF] shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
          <div className="flex flex-col items-center gap-3">
            <Loader2
              size={30}
              className="animate-spin text-[#8B704B]"
            />
            <p className="text-sm text-[#777368]">
              Loading inventory...
            </p>
          </div>
        </div>
      ) : (
        <>
          <InventoryTable
            inventory={inventory}
            onManageStock={handleManageStock}
          />

          <InventoryPagination
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        </>
      )}

      {/* Stock Update Dialog */}
      <StockUpdateDialog
        product={selectedProduct}
        isOpen={isDialogOpen}
        isUpdating={isUpdating}
        onClose={handleCloseDialog}
        onSubmit={handleUpdateStock}
      />
    </div>
  );
}
