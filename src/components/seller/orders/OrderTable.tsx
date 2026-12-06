
import {
  ShoppingBag,
  RefreshCw,
} from "lucide-react";

import type { SellerOrder } from "@/types/seller-order";

import OrderRow from "./OrderRow";

interface OrderTableProps {
  orders: SellerOrder[];
  isLoading?: boolean;
  onViewDetails: (order: SellerOrder) => void;
  onManageStatus: (order: SellerOrder) => void;
  onRefresh?: () => void;
}

const tableHeadings = [
  "Order",
  "Customer",
  "Items",
  "Your Subtotal",
  "Status",
  "Actions",
];

export default function OrderTable({
  orders,
  isLoading = false,
  onViewDetails,
  onManageStatus,
  onRefresh,
}: OrderTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E3DED3] bg-[#F3F0E8] shadow-[5px_5px_12px_#d8d5cd,-5px_-5px_12px_#ffffff]">
      {/* Table Header */}
      <div className="flex flex-col gap-3 border-b border-[#E3DED3] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#292923]">
            Customer Orders
          </h2>

          <p className="mt-1 text-xs text-[#88847B]">
            Manage orders containing products from your store
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DEDAD1] px-3 py-2 text-sm font-medium text-[#77746C] transition hover:bg-[#EAE7DF] disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        )}
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-left">
          <thead className="border-b border-[#E3DED3] bg-[#EAE7DF]">
            <tr>
              {tableHeadings.map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#77746C]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr
                  key={index}
                  className="border-b border-[#E3DED3]"
                >
                  {tableHeadings.map((heading) => (
                    <td key={heading} className="px-5 py-5">
                      <div className="h-4 w-24 animate-pulse rounded bg-[#DEDAD1]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : orders.length > 0 ? (
              orders.map((order) => (
                <OrderRow
                  key={order.id}
                  order={order}
                  onViewDetails={onViewDetails}
                  onManageStatus={onManageStatus}
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan={tableHeadings.length}
                  className="px-5 py-16 text-center"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="rounded-2xl bg-[#EAE7DF] p-4">
                      <ShoppingBag
                        size={28}
                        className="text-[#A39D90]"
                      />
                    </div>

                    <h3 className="mt-4 text-base font-semibold text-[#292923]">
                      No orders found
                    </h3>

                    <p className="mt-1 text-sm text-[#88847B]">
                      Orders containing your store's products will appear here.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {!isLoading && orders.length > 0 && (
        <div className="border-t border-[#E3DED3] px-5 py-3">
          <p className="text-xs text-[#88847B]">
            Showing {orders.length} {orders.length === 1 ? "order" : "orders"} on this page
          </p>
        </div>
      )}
    </div>
  );
}
