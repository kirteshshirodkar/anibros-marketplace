
import type { Pagination } from "@/types/product";

interface ProductPaginationProps {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}

export default function ProductPagination({
  pagination,
  onPageChange,
}: ProductPaginationProps) {
  if (pagination.totalPages <= 1) {
    return null;
  }

  const buttonBase = `
    rounded-xl border border-[#E2DACE]
    bg-[#F5F1E8] px-5 py-2.5
    text-sm font-semibold text-[#777166]
    shadow-[4px_4px_8px_#ded9d0,-4px_-4px_8px_#ffffff]
    transition-all duration-200
    hover:border-[#A7835B]/40 hover:text-[#A7835B]
    active:scale-[0.98]
    disabled:cursor-not-allowed
    disabled:opacity-40
    disabled:shadow-none
  `;

  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
      {/* Previous Button */}
      <button
        type="button"
        onClick={() => onPageChange(pagination.currentPage - 1)}
        disabled={!pagination.hasPreviousPage}
        className={buttonBase}
      >
        ← Previous
      </button>

      {/* Page Information */}
      <div
        className="
          flex items-center gap-3 rounded-xl
          border border-[#EAE3D7]
          bg-[#F5F1E8] px-4 py-2
          shadow-[inset_3px_3px_6px_#ded9d0,inset_-3px_-3px_6px_#ffffff]
        "
      >
        <span className="text-xs font-medium text-[#8C887F]">
          PAGE
        </span>

        <span
          className="
            flex h-9 min-w-9 items-center justify-center
            rounded-lg bg-[#292923] px-3
            text-sm font-bold text-[#F5F1E8]
            shadow-[3px_3px_6px_#d5cfc5,-3px_-3px_6px_#ffffff]
          "
        >
          {pagination.currentPage}
        </span>

        <span className="text-sm text-[#8C887F]">
          of {pagination.totalPages}
        </span>
      </div>

      {/* Next Button */}
      <button
        type="button"
        onClick={() => onPageChange(pagination.currentPage + 1)}
        disabled={!pagination.hasNextPage}
        className={buttonBase}
      >
        Next →
      </button>
    </div>
  );
}
