
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import type { InventoryPagination as InventoryPaginationType } from "@/types/seller-inventory";

interface InventoryPaginationProps {
  pagination: InventoryPaginationType;
  onPageChange: (page: number) => void;
}

export default function InventoryPagination({
  pagination,
  onPageChange,
}: InventoryPaginationProps) {
  const {
    currentPage,
    pageSize,
    totalProducts,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  const startItem =
    totalProducts === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const endItem = Math.min(currentPage * pageSize, totalProducts);

  const getVisiblePages = () => {
    const pages: number[] = [];

    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    return pages;
  };

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border border-[#D8D4CA] text-sm font-medium text-[#625D52] transition hover:bg-[#F3F0E8] disabled:cursor-not-allowed disabled:opacity-40";

  if (totalPages <= 1) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-white/60 bg-[#EAE7DF] px-5 py-4 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#777368]">
          Showing{" "}
          <span className="font-semibold text-[#292923]">
            {startItem}-{endItem}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-[#292923]">
            {totalProducts}
          </span>{" "}
          products
        </p>

        <p className="text-xs text-[#918B7E]">
          {totalProducts === 0 ? "No products to display" : "Page 1 of 1"}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/60 bg-[#EAE7DF] px-5 py-4 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff] sm:flex-row sm:items-center sm:justify-between">
      {/* Results count */}
      <p className="text-sm text-[#777368]">
        Showing{" "}
        <span className="font-semibold text-[#292923]">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-[#292923]">
          {totalProducts}
        </span>{" "}
        products
      </p>

      {/* Page controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={!hasPreviousPage}
          aria-label="First page"
          className={buttonClass}
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!hasPreviousPage}
          aria-label="Previous page"
          className={buttonClass}
        >
          <ChevronLeft size={16} />
        </button>

        {getVisiblePages().map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-label={`Go to page ${page}`}
            aria-current={page === currentPage ? "page" : undefined}
            className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-semibold transition ${
              page === currentPage
                ? "bg-[#292923] text-white"
                : "border border-[#D8D4CA] text-[#625D52] hover:bg-[#F3F0E8]"
            }`}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!hasNextPage}
          aria-label="Next page"
          className={buttonClass}
        >
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={!hasNextPage}
          aria-label="Last page"
          className={buttonClass}
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}
