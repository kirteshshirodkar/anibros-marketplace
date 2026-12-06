
import { Search, SlidersHorizontal, X, RotateCcw } from "lucide-react";

import type {
  OrderItemStatus,
  SellerOrderFilters,
} from "@/types/seller-order";

interface OrderToolbarProps {
  filters: SellerOrderFilters;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: OrderItemStatus | "") => void;
  onClearFilters: () => void;
}

const statusOptions: {
  label: string;
  value: OrderItemStatus | "";
}[] = [
  { label: "All Statuses", value: "" },
  { label: "Pending", value: "PENDING" },
  { label: "Processing", value: "PROCESSING" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export default function OrderToolbar({
  filters,
  onSearchChange,
  onStatusChange,
  onClearFilters,
}: OrderToolbarProps) {
  const hasActiveFilters = Boolean(filters.search || filters.status);

  return (
    <div className="rounded-2xl border border-[#E3DED3] bg-[#F3F0E8] p-4 shadow-[5px_5px_12px_#d8d5cd,-5px_-5px_12px_#ffffff]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99958B]"
          />

          <input
            type="text"
            value={filters.search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search order number, customer or product..."
            className="w-full rounded-xl border border-[#DEDAD1] bg-[#EAE7DF] py-3 pl-11 pr-10 text-sm text-[#292923] outline-none transition placeholder:text-[#99958B] focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20"
          />

          {filters.search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#99958B] transition hover:text-[#292923]"
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <div className="relative w-full lg:w-56">
          <SlidersHorizontal
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#99958B]"
          />

          <select
            value={filters.status}
            onChange={(event) =>
              onStatusChange(event.target.value as OrderItemStatus | "")
            }
            className="w-full appearance-none rounded-xl border border-[#DEDAD1] bg-[#EAE7DF] py-3 pl-10 pr-4 text-sm text-[#292923] outline-none transition focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Clear Filters */}
        <button
          type="button"
          onClick={onClearFilters}
          disabled={!hasActiveFilters}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DEDAD1] px-4 py-3 text-sm font-medium text-[#77746C] transition hover:bg-[#EAE7DF] hover:text-[#292923] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={15} />
          Clear Filters
        </button>
      </div>
    </div>
  );
}
