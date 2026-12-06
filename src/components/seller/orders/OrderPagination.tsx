
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import type { SellerOrderPagination } from "@/types/seller-order";

interface OrderPaginationProps {
  pagination: SellerOrderPagination;
  onPageChange: (page: number) => void;
}

export default function OrderPagination({
  pagination,
  onPageChange,
}: OrderPaginationProps) {
  const {
    currentPage,
    pageSize,
    totalOrders,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  if (totalOrders === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalOrders);

  const buttonClass =
    "flex h-9 w-9 items-center justify-center rounded-lg border border-[#DEDAD1] text-[#55534C] transition hover:bg-[#EAE7DF] disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[#E3DED3] bg-[#F3F0E8] px-5 py-4 shadow-[5px_5px_12px_#d8d5cd,-5px_-5px_12px_#ffffff] sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-[#77746C]">
        Showing{" "}
        <span className="font-semibold text-[#292923]">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-[#292923]">
          {totalOrders}
        </span>{" "}
        orders
      </p>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={!hasPreviousPage}
          className={buttonClass}
          aria-label="First page"
        >
          <ChevronsLeft size={17} />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!hasPreviousPage}
          className={buttonClass}
          aria-label="Previous page"
        >
          <ChevronLeft size={17} />
        </button>

        <span className="min-w-24 text-center text-sm font-medium text-[#292923]">
          Page {currentPage} of {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!hasNextPage}
          className={buttonClass}
          aria-label="Next page"
        >
          <ChevronRight size={17} />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={!hasNextPage}
          className={buttonClass}
          aria-label="Last page"
        >
          <ChevronsRight size={17} />
        </button>
      </div>
    </div>
  );
}
