
import type {
  Category,
  ProductFiltersState,
} from "@/types/product";

import type { FormEvent } from "react";

interface ProductFiltersProps {
  categories: Category[];
  filters: ProductFiltersState;
  onChange: (filters: ProductFiltersState) => void;
  onApply: () => void;
  onClear: () => void;
}

const inputStyles = `
  w-full rounded-xl border border-[#EAE3D7]
  bg-[#F5F1E8] px-3 py-3 text-sm text-[#292923]
  outline-none
  shadow-[inset_3px_3px_6px_#ded9d0,inset_-3px_-3px_6px_#ffffff]
  transition-all duration-200
  placeholder:text-[#AAA296]
  focus:border-[#A7835B]/50
  focus:shadow-[inset_2px_2px_5px_#ded9d0,inset_-2px_-2px_5px_#ffffff,0_0_0_2px_#A7835B20]
`;

const labelStyles = `
  mb-2 block text-xs font-semibold uppercase
  tracking-[0.12em] text-[#777166]
`;

export default function ProductFilters({
  categories,
  filters,
  onChange,
  onApply,
  onClear,
}: ProductFiltersProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="
        rounded-2xl border border-[#EAE3D7]
        bg-[#F5F1E8] p-5 sm:p-6
        shadow-[7px_7px_16px_#ded9d0,-7px_-7px_16px_#ffffff]
      "
    >
      {/* Filter Heading */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#292923]">
            Refine Products
          </h2>

          <p className="mt-1 text-xs text-[#8C887F]">
            Find exactly what you're looking for
          </p>
        </div>

        <span
          className="
            rounded-full border border-[#DCCDB9]
            bg-[#EFE8DC] px-3 py-1.5
            text-[10px] font-semibold uppercase
            tracking-wider text-[#A7835B]
          "
        >
          Filters
        </span>
      </div>

      {/* Filter Fields */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {/* Search */}
        <div>
          <label htmlFor="product-search" className={labelStyles}>
            Search Products
          </label>

          <input
            id="product-search"
            type="search"
            placeholder="Search products..."
            value={filters.search}
            onChange={(e) =>
              onChange({ ...filters, search: e.target.value })
            }
            className={inputStyles}
          />
        </div>

        {/* Category */}
        <div>
          <label htmlFor="product-category" className={labelStyles}>
            Category
          </label>

          <select
            id="product-category"
            value={filters.category}
            onChange={(e) =>
              onChange({ ...filters, category: e.target.value })
            }
            className={inputStyles}
          >
            <option value="">All Categories</option>

            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Minimum Price */}
        <div>
          <label htmlFor="min-price" className={labelStyles}>
            Min Price (₹)
          </label>

          <input
            id="min-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="Minimum"
            value={filters.minPrice}
            onChange={(e) =>
              onChange({ ...filters, minPrice: e.target.value })
            }
            className={inputStyles}
          />
        </div>

        {/* Maximum Price */}
        <div>
          <label htmlFor="max-price" className={labelStyles}>
            Max Price (₹)
          </label>

          <input
            id="max-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="Maximum"
            value={filters.maxPrice}
            onChange={(e) =>
              onChange({ ...filters, maxPrice: e.target.value })
            }
            className={inputStyles}
          />
        </div>

        {/* Sorting */}
        <div>
          <label htmlFor="product-sort" className={labelStyles}>
            Sort By
          </label>

          <select
            id="product-sort"
            value={filters.sort}
            onChange={(e) =>
              onChange({
                ...filters,
                sort: e.target.value as ProductFiltersState["sort"],
              })
            }
            className={inputStyles}
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-[#E5DED2] pt-5">
        <button
          type="button"
          onClick={onClear}
          className="
            rounded-xl border border-[#E2DACE]
            bg-[#F5F1E8] px-5 py-3
            text-sm font-medium text-[#777166]
            shadow-[4px_4px_8px_#ded9d0,-4px_-4px_8px_#ffffff]
            transition-all duration-200
            hover:text-[#292923]
            hover:shadow-[inset_2px_2px_5px_#ded9d0,inset_-2px_-2px_5px_#ffffff]
            active:scale-[0.98]
          "
        >
          Clear Filters
        </button>

        <button
          type="submit"
          className="
            rounded-xl border border-[#292923]
            bg-[#292923] px-7 py-3
            text-sm font-semibold tracking-wide text-[#F5F1E8]
            shadow-[4px_4px_9px_#d5cfc5,-4px_-4px_9px_#ffffff]
            transition-all duration-200
            hover:border-[#A7835B]
            hover:bg-[#A7835B]
            active:scale-[0.98]
          "
        >
          Apply Filters
        </button>
      </div>
    </form>
  );
}
