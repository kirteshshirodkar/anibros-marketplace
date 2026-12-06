
import {
  ShoppingBag,
  Clock3,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Layers3,
} from "lucide-react";

import type { SellerOrderStats } from "@/types/seller-order";

interface OrderStatsProps {
  stats: SellerOrderStats;
  isLoading?: boolean;
}

const statConfig = [
  {
    key: "totalOrders",
    label: "Total Orders",
    icon: ShoppingBag,
    color: "text-[#8B7355]",
    bg: "bg-[#E9E1D3]",
  },
  {
    key: "pendingOrders",
    label: "Pending",
    icon: Clock3,
    color: "text-amber-700",
    bg: "bg-amber-100",
  },
  {
    key: "processingOrders",
    label: "Processing",
    icon: Package,
    color: "text-blue-700",
    bg: "bg-blue-100",
  },
  {
    key: "shippedOrders",
    label: "Shipped",
    icon: Truck,
    color: "text-indigo-700",
    bg: "bg-indigo-100",
  },
  {
    key: "deliveredOrders",
    label: "Delivered",
    icon: CheckCircle2,
    color: "text-green-700",
    bg: "bg-green-100",
  },
  {
    key: "cancelledOrders",
    label: "Cancelled",
    icon: XCircle,
    color: "text-red-700",
    bg: "bg-red-100",
  },
  {
    key: "mixedOrders",
    label: "Mixed Status",
    icon: Layers3,
    color: "text-purple-700",
    bg: "bg-purple-100",
  },
] as const;

export default function OrderStats({
  stats,
  isLoading = false,
}: OrderStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
      {statConfig.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.key}
            className="rounded-2xl border border-[#E3DED3] bg-[#F3F0E8] p-5 shadow-[5px_5px_12px_#d8d5cd,-5px_-5px_12px_#ffffff]"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#77746C]">
                {item.label}
              </p>

              <div className={`rounded-xl p-2 ${item.bg}`}>
                <Icon size={18} className={item.color} />
              </div>
            </div>

            {isLoading ? (
              <div className="mt-4 h-8 w-16 animate-pulse rounded-lg bg-[#DEDAD1]" />
            ) : (
              <p className="mt-4 text-2xl font-bold text-[#292923]">
                {stats[item.key]}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
