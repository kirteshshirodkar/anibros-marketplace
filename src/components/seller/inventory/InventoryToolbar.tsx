
import { Search, RotateCcw } from "lucide-react";
import type {
  InventoryCategory,
  InventoryFiltersState,
  InventoryStockStatus,
} from "@/types/seller-inventory";

interface InventoryToolbarProps {
  filters: InventoryFiltersState;
  categories: InventoryCategory[];
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStockStatusChange: (value: InventoryStockStatus | "") => void;
  onClearFilters: () => void;
}

export default function InventoryToolbar({
  filters,
  categories,
  onSearchChange,
  onCategoryChange,
  onStockStatusChange,
  onClearFilters,
}: InventoryToolbarProps) {
  const hasFilters =
    filters.search.trim() !== "" ||
    filters.categoryId !== "" ||
    filters.stockStatus !== "";

  const selectClass =
    "h-11 w-full rounded-xl border border-[#D8D4CA] bg-[#F3F0E8] px-3 text-sm text-[#292923] outline-none transition focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20";

  return (
    <section className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-4 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#918B7E]"
          />
          <input
            type="text"
            value={filters.search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search products..."
            className="h-11 w-full rounded-xl border border-[#D8D4CA] bg-[#F3F0E8] pl-10 pr-4 text-sm text-[#292923] outline-none transition placeholder:text-[#A29C90] focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20"
          />
        </div>

        {/* Category */}
        <div className="w-full lg:w-52">
          <select
            value={filters.categoryId}
            onChange={(event) => onCategoryChange(event.target.value)}
            className={selectClass}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Stock Status */}
        <div className="w-full lg:w-48">
          <select
            value={filters.stockStatus}
            onChange={(event) =>
              onStockStatusChange(
                event.target.value as InventoryStockStatus | ""
              )
            }
            className={selectClass}
          >
            <option value="">All Stock Levels</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>
        </div>

        {/* Clear Filters */}
        <button
          type="button"
          onClick={onClearFilters}
          disabled={!hasFilters}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D8D4CA] px-4 text-sm font-medium text-[#625D52] transition hover:bg-[#F3F0E8] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={15} />
          Clear
        </button>
      </div>
    </section>
  );
}
