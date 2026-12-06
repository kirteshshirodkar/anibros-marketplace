
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Boxes,
} from "lucide-react";

import type { InventoryStats as InventoryStatsType } from "@/types/seller-inventory";

interface InventoryStatsProps {
  stats: InventoryStatsType;
}

export default function InventoryStats({
  stats,
}: InventoryStatsProps) {
  const cards = [
    {
      label: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      iconColor: "text-[#8B704B]",
      iconBg: "bg-[#F1E8D9]",
    },
    {
      label: "In Stock",
      value: stats.inStock,
      icon: CheckCircle2,
      iconColor: "text-emerald-700",
      iconBg: "bg-emerald-100",
    },
    {
      label: "Low Stock",
      value: stats.lowStock,
      icon: AlertTriangle,
      iconColor: "text-amber-700",
      iconBg: "bg-amber-100",
    },
    {
      label: "Out of Stock",
      value: stats.outOfStock,
      icon: XCircle,
      iconColor: "text-red-700",
      iconBg: "bg-red-100",
    },
  ];

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-5 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#777368]">
                  {card.label}
                </p>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon size={20} className={card.iconColor} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-semibold tracking-tight text-[#292923]">
                {card.value.toLocaleString("en-IN")}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/60 bg-[#EAE7DF] px-5 py-4 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1E8D9]">
            <Boxes size={20} className="text-[#8B704B]" />
          </div>

          <div>
            <p className="text-sm font-medium text-[#777368]">
              Total Available Units
            </p>

            <p className="mt-1 text-xl font-semibold text-[#292923]">
              {stats.totalUnits.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <span className="hidden text-xs text-[#777368] sm:block">
          Across all your products and variants
        </span>
      </div>
    </section>
  );
}
