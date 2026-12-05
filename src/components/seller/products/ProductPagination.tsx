
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { SellerProductPagination } from "@/types/seller-product";

interface ProductPaginationProps {
  pagination: SellerProductPagination;
  onPageChange: (page: number) => void;
}

export default function ProductPagination({
  pagination,
  onPageChange,
}: ProductPaginationProps) {
  const {
    currentPage,
    totalPages,
    totalProducts,
    pageSize,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  if (totalProducts === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalProducts);

  const pages = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  );

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/60 bg-[#EAE7DF] p-4 shadow-[4px_4px_12px_#d8d5ce,-4px_-4px_12px_#ffffff] sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-[#777368]">
        Showing <span className="font-semibold text-[#292923]">{start}–{end}</span>{" "}
        of <span className="font-semibold text-[#292923]">{totalProducts}</span> products
      </p>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          disabled={!hasPreviousPage}
          onClick={() => onPageChange(currentPage - 1)}
          className="rounded-lg p-2 text-[#625E55] transition hover:bg-[#F3F0E8] disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Previous page"
        >
          <ChevronLeft size={18} />
        </button>

        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition ${
              page === currentPage
                ? "bg-[#B69A70] text-white shadow-sm"
                : "text-[#625E55] hover:bg-[#F3F0E8]"
            }`}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          disabled={!hasNextPage}
          onClick={() => onPageChange(currentPage + 1)}
          className="rounded-lg p-2 text-[#625E55] transition hover:bg-[#F3F0E8] disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Next page"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
