
"use client";

import { useEffect, useState } from "react";

import ProductFilters from "./ProductFilters";
import ProductGrid from "./ProductGrid";
import ProductPagination from "./ProductPagination";

import type {
  Category,
  Pagination,
  Product,
  ProductFiltersState,
  ProductListResponse,
} from "@/types/product";

const initialFilters: ProductFiltersState = {
  search: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

export default function StorefrontProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [filters, setFilters] =
    useState<ProductFiltersState>(initialFilters);

  const [appliedFilters, setAppliedFilters] =
    useState<ProductFiltersState>(initialFilters);

  const [pagination, setPagination] = useState<Pagination | null>(null);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch("/api/categories");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load categories");
        }

        setCategories(data.categories);
      } catch (error) {
        console.error("Category fetching error:", error);
      }
    }

    fetchCategories();
  }, []);

  // Fetch products whenever applied filters or page changes
  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();

        if (appliedFilters.search.trim()) {
          params.set("search", appliedFilters.search.trim());
        }

        if (appliedFilters.category) {
          params.set("category", appliedFilters.category);
        }

        if (appliedFilters.minPrice) {
          params.set("minPrice", appliedFilters.minPrice);
        }

        if (appliedFilters.maxPrice) {
          params.set("maxPrice", appliedFilters.maxPrice);
        }

        params.set("sort", appliedFilters.sort);
        params.set("page", page.toString());
        params.set("limit", "12");

        const response = await fetch(
          `/api/products?${params.toString()}`,
          {
            signal: controller.signal,
          }
        );

        const data: ProductListResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load products");
        }

        setProducts(data.products);
        setPagination(data.pagination);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Product fetching error:", error);

        setProducts([]);
        setPagination(null);

        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => controller.abort();
  }, [appliedFilters, page]);

  // Apply filters
  function handleApplyFilters() {
    setPage(1);
    setAppliedFilters({ ...filters });
  }

  // Clear filters
  function handleClearFilters() {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setPage(1);
  }

  // Change page
  function handlePageChange(newPage: number) {
    if (
      newPage < 1 ||
      (pagination && newPage > pagination.totalPages)
    ) {
      return;
    }

    setPage(newPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <section className="min-h-screen bg-[#F5F1E8]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        {/* Page Heading */}
        <div className="mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A7835B]">
            Our Collection
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#292923] sm:text-4xl">
            Discover Products
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-[#8C887F] sm:text-base">
            Explore our curated marketplace and discover products
            selected to match your style and needs.
          </p>

          <div className="mt-5 h-1 w-16 rounded-full bg-[#A7835B]" />
        </div>

        {/* Filters */}
        <ProductFilters
          categories={categories}
          filters={filters}
          onChange={setFilters}
          onApply={handleApplyFilters}
          onClear={handleClearFilters}
        />

        {/* Product Section Heading */}
        <div className="mb-5 mt-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#292923]">
              All Products
            </h2>

            <p className="mt-1 text-xs text-[#8C887F]">
              Explore our available collection
            </p>
          </div>

          {!loading && pagination && (
            <span
              className="
                rounded-full border border-[#E2DACE]
                bg-[#F5F1E8] px-4 py-2
                text-xs font-semibold text-[#A7835B]
                shadow-[3px_3px_7px_#ded9d0,-3px_-3px_7px_#ffffff]
              "
            >
              {pagination.totalProducts} products found
            </span>
          )}
        </div>

        {/* Error Message */}
        {error ? (
          <div
            className="
              rounded-2xl border border-[#E8CFC5]
              bg-[#F5E9E4] p-8 text-center
              shadow-[5px_5px_12px_#ded9d0,-5px_-5px_12px_#ffffff]
            "
          >
            <h3 className="font-semibold text-[#8A5143]">
              Unable to load products
            </h3>

            <p className="mt-2 text-sm text-[#9A6B60]">
              {error}
            </p>

            <button
              type="button"
              onClick={handleApplyFilters}
              className="
                mt-5 rounded-xl bg-[#292923]
                px-6 py-2.5 text-sm font-medium
                text-[#F5F1E8] transition
                hover:bg-[#A7835B]
                active:scale-[0.98]
              "
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Product Grid */}
            <ProductGrid
              products={products}
              loading={loading}
            />

            {/* Pagination */}
            {!loading && pagination && (
              <ProductPagination
                pagination={pagination}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
