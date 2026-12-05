"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Package,
  Plus,
  RefreshCw,
} from "lucide-react";

import ProductStats from "./ProductStats";
import ProductToolbar from "./ProductToolbar";
import ProductTable from "./ProductTable";
import ProductPagination from "./ProductPagination";

import type {
  SellerCategory,
  SellerProduct,
  SellerProductPagination,
  SellerProductStats,
} from "@/types/seller-product";

const emptyStats: SellerProductStats = {
  total: 0,
  active: 0,
  onHold: 0,
  archived: 0,
};

const emptyPagination: SellerProductPagination = {
  currentPage: 1,
  pageSize: 10,
  totalProducts: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export default function SellerProducts() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [categories, setCategories] = useState<SellerCategory[]>([]);
  const [stats, setStats] = useState(emptyStats);
  const [pagination, setPagination] = useState(emptyPagination);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  // These states will be connected to the product form/dialog next.
  const [editingProduct, setEditingProduct] = useState<SellerProduct | null>(
    null,
  );
  const [showProductForm, setShowProductForm] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const fetchCategories = useCallback(async () => {
    setCategoryLoading(true);
    setCategoryError("");

    try {
      const response = await fetch("/api/seller/categories", {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load categories");
      }

      setCategories(result.categories ?? []);
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Unable to load categories",
      );
    } finally {
      setCategoryLoading(false);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();

    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }

    if (categoryId) {
      params.set("categoryId", categoryId);
    }

    if (status) {
      params.set("status", status);
    }

    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", String(limit));

    try {
      const response = await fetch(
        `/api/seller/products?${params.toString()}`,
        {
          credentials: "include",
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load products");
      }

      setProducts(result.products ?? []);
      setPagination(result.pagination ?? emptyPagination);
      setStats(result.stats ?? emptyStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, categoryId, status, sort, page, limit]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function handleFilterChange(setter: (value: string) => void, value: string) {
    setter(value);
    setPage(1);
  }

  function handleLimitChange(value: number) {
    setLimit(value);
    setPage(1);
  }

  function handleAddProduct() {
    setEditingProduct(null);
    setShowProductForm(true);
  }

  function handleEditProduct(product: SellerProduct) {
    setEditingProduct(product);
    setShowProductForm(true);
  }

  function handleCloseProductForm() {
    setShowProductForm(false);
    setEditingProduct(null);
  }

  return (
    <main className="min-h-screen bg-[#F3F0E8] px-4 py-8 text-[#292923] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Page header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/seller/dashboard"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#777368] transition hover:text-[#8B704B]"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A70]">
              Seller Workspace
            </p>

            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Product Management
            </h1>

            <p className="mt-2 text-sm text-[#777368]">
              Manage your products, inventory, pricing, and availability.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddProduct}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B69A70] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#a88b61]"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>

        {/* Statistics */}
        <ProductStats stats={stats} />

        {/* Category loading/error notice */}
        {categoryError && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <span>{categoryError}</span>
            <button
              type="button"
              onClick={fetchCategories}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Filters */}
        <ProductToolbar
          search={search}
          categoryId={categoryId}
          status={status}
          sort={sort}
          limit={limit}
          categories={categories}
          onSearchChange={(value) => handleFilterChange(setSearch, value)}
          onCategoryChange={(value) => handleFilterChange(setCategoryId, value)}
          onStatusChange={(value) => handleFilterChange(setStatus, value)}
          onSortChange={(value) => handleFilterChange(setSort, value)}
          onLimitChange={handleLimitChange}
          onAddProduct={handleAddProduct}
        />

        {/* Products */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Your Products</h2>
              <p className="mt-1 text-xs text-[#777368]">
                {pagination.totalProducts} products matching your filters
              </p>
            </div>

            <button
              type="button"
              onClick={fetchProducts}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#777368] transition hover:bg-[#EAE7DF] hover:text-[#8B704B] disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </div>

              <button
                type="button"
                onClick={fetchProducts}
                className="font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-white/60 bg-[#EAE7DF] shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
              <Loader2 size={30} className="animate-spin text-[#B69A70]" />
              <p className="text-sm text-[#777368]">Loading your products...</p>
            </div>
          ) : !error ? (
            <>
              <ProductTable
                products={products}
                onEdit={handleEditProduct}
                onDelete={(product) => {
                  // Delete/archive dialog will be connected in the next step.
                  console.log("Archive product:", product.id);
                }}
              />

              <ProductPagination
                pagination={pagination}
                onPageChange={setPage}
              />
            </>
          ) : null}
        </section>

        {/* Form integration comes in the next step. */}
        {showProductForm && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Product form is the next component we'll connect.
            {editingProduct && ` Editing: ${editingProduct.name}`}
            <button
              type="button"
              onClick={handleCloseProductForm}
              className="ml-3 font-semibold underline"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
