
"use client";

import { Search, X } from "lucide-react";

interface SellerToolbarProps {
  search: string;
  status: string;
  storeStatus: string;
  plan: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onStoreStatusChange: (value: string) => void;
  onPlanChange: (value: string) => void;
  onClear: () => void;
}

const selectClass =
  "h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function SellerToolbar({
  search,
  status,
  storeStatus,
  plan,
  onSearchChange,
  onStatusChange,
  onStoreStatusChange,
  onPlanChange,
  onClear,
}: SellerToolbarProps) {
  const hasFilters = Boolean(
    search || status || storeStatus || plan,
  );

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex flex-col gap-3 xl:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
            placeholder="Search seller, email, or store..."
            className="h-10 w-full rounded-lg border border-gray-300 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={status}
            onChange={(event) =>
              onStatusChange(event.target.value)
            }
            className={selectClass}
            aria-label="Seller status"
          >
            <option value="">All Seller Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          <select
            value={storeStatus}
            onChange={(event) =>
              onStoreStatusChange(event.target.value)
            }
            className={selectClass}
            aria-label="Store status"
          >
            <option value="">All Store Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          <select
            value={plan}
            onChange={(event) =>
              onPlanChange(event.target.value)
            }
            className={selectClass}
            aria-label="Subscription plan"
          >
            <option value="">All Plans</option>
            <option value="FREE">Free</option>
            <option value="PRO">Pro</option>
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <X size={16} />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
