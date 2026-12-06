
import {
  Eye,
  Package,
  CalendarDays,
  UserRound,
  IndianRupee,
  ArrowUpRight,
} from "lucide-react";

import type {
  SellerOrder,
  SellerOrderStatus,
} from "@/types/seller-order";

interface OrderRowProps {
  order: SellerOrder;
  onViewDetails: (order: SellerOrder) => void;
  onManageStatus: (order: SellerOrder) => void;
}

const statusStyles: Record<
  SellerOrderStatus,
  string
> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  PROCESSING: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
  MIXED: "bg-purple-100 text-purple-800 border-purple-200",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function formatStatus(status: SellerOrderStatus) {
  return status === "MIXED"
    ? "Mixed Status"
    : status.charAt(0) + status.slice(1).toLowerCase();
}

export default function OrderRow({
  order,
  onViewDetails,
  onManageStatus,
}: OrderRowProps) {
  return (
    <tr className="border-b border-[#E3DED3] transition hover:bg-[#EAE7DF]/60">
      {/* Order */}
      <td className="px-5 py-4">
        <div className="flex flex-col gap-1">
          <span className="font-semibold text-[#292923]">
            {order.orderNumber}
          </span>

          <span className="flex items-center gap-1.5 text-xs text-[#88847B]">
            <CalendarDays size={13} />
            {formatDate(order.createdAt)}
          </span>
        </div>
      </td>

      {/* Customer */}
      <td className="px-5 py-4">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 rounded-full bg-[#E9E1D3] p-2">
            <UserRound size={15} className="text-[#8B7355]" />
          </div>

          <div className="min-w-0">
            <p className="max-w-40 truncate text-sm font-medium text-[#292923]">
              {order.customer.name}
            </p>

            <p className="max-w-40 truncate text-xs text-[#88847B]">
              {order.customer.email}
            </p>
          </div>
        </div>
      </td>

      {/* Items */}
      <td className="px-5 py-4">
        <div className="flex items-center gap-2">
          <Package size={16} className="text-[#99958B]" />

          <span className="text-sm font-medium text-[#55534C]">
            {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
          </span>
        </div>
      </td>

      {/* Seller Subtotal */}
      <td className="px-5 py-4">
        <div className="flex items-center gap-1 text-sm font-semibold text-[#292923]">
          <IndianRupee size={14} />
          {Number(order.sellerSubtotal).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </div>
        <p className="mt-1 text-xs text-[#99958B]">
          Your subtotal
        </p>
      </td>

      {/* Status */}
      <td className="px-5 py-4">
        <span
          className={`inline-flex items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[order.status]}`}
        >
          {formatStatus(order.status)}
        </span>
      </td>

      {/* Actions */}
      <td className="px-5 py-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(order)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DEDAD1] bg-[#F3F0E8] px-3 py-2 text-xs font-medium text-[#55534C] transition hover:border-[#B69A70] hover:text-[#8B7355]"
          >
            <Eye size={14} />
            Details
          </button>

          {order.status !== "DELIVERED" &&
            order.status !== "CANCELLED" && (
              <button
                type="button"
                onClick={() => onManageStatus(order)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#292923] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#46443B]"
              >
                Manage
                <ArrowUpRight size={14} />
              </button>
            )}
        </div>
      </td>
    </tr>
  );
}
