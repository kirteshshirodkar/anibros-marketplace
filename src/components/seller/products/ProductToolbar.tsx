
import { Plus, Search, SlidersHorizontal, X } from "lucide-react";

import type {
  SellerCategory,
  SellerProductStatus,
} from "@/types/seller-product";

interface ProductToolbarProps {
  search: string;
  categoryId: string;
  status: string;
  sort: string;
  limit: number;
  categories: SellerCategory[];
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onLimitChange: (value: number) => void;
  onAddProduct: () => void;
}

const controlClass =
  "w-full rounded-xl border border-[#D8D2C6] bg-[#F3F0E8] px-3 py-2.5 text-sm text-[#292923] outline-none transition focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20";

export default function ProductToolbar({
  search,
  categoryId,
  status,
  sort,
  limit,
  categories,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onSortChange,
  onLimitChange,
  onAddProduct,
}: ProductToolbarProps) {
  const hasFilters = Boolean(search || categoryId || status);

  function clearFilters() {
    onSearchChange("");
    onCategoryChange("");
    onStatusChange("");
    onSortChange("newest");
  }

  return (
    <div className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-4 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#918B7F]"
          />

          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search products by name or description..."
            className={`${controlClass} pl-10`}
          />
        </div>

        <button
          type="button"
          onClick={onAddProduct}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B69A70] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#a88b61]"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={categoryId}
          onChange={(event) => onCategoryChange(event.target.value)}
          className={controlClass}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className={controlClass}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="ARCHIVED">Archived</option>
        </select>

        <select
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
          className={controlClass}
          aria-label="Sort products"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name_asc">Name: A to Z</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>

        <select
          value={limit}
          onChange={(event) => onLimitChange(Number(event.target.value))}
          className={controlClass}
          aria-label="Products per page"
        >
          <option value={10}>10 per page</option>
          <option value={20}>20 per page</option>
          <option value={48}>48 per page</option>
        </select>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B704B] hover:text-[#6F5637]"
        >
          <X size={14} />
          Clear filters
        </button>
      )}
    </div>
  );
}
