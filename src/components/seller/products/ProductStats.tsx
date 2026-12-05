
import {
  Package,
  CheckCircle2,
  PauseCircle,
  Archive,
} from "lucide-react";

import type { SellerProductStats } from "@/types/seller-product";

interface ProductStatsProps {
  stats: SellerProductStats;
}

const cards = [
  {
    key: "total",
    label: "Total Products",
    icon: Package,
  },
  {
    key: "active",
    label: "Active Products",
    icon: CheckCircle2,
  },
  {
    key: "onHold",
    label: "On Hold",
    icon: PauseCircle,
  },
  {
    key: "archived",
    label: "Archived",
    icon: Archive,
  },
] as const;

export default function ProductStats({ stats }: ProductStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.key}
            className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-5 shadow-[6px_6px_16px_#d8d5ce,-6px_-6px_16px_#ffffff]"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#777368]">
                {card.label}
              </p>

              <Icon size={19} className="text-[#B69A70]" />
            </div>

            <p className="mt-3 text-3xl font-semibold tracking-tight text-[#292923]">
              {stats[card.key]}
            </p>
          </div>
        );
      })}
    </div>
  );
}
