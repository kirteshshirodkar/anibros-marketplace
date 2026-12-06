import { Package } from "lucide-react";
import type { InventoryProduct } from "@/types/seller-inventory";
import InventoryRow from "./InventoryRow";
interface InventoryTableProps {
  inventory: InventoryProduct[];
  onManageStock: (product: InventoryProduct) => void;
}

export default function InventoryTable({
  inventory,
  onManageStock,
}: InventoryTableProps) {
  if (inventory.length === 0) {
    return (
      <div className="rounded-2xl border border-white/60 bg-[#EAE7DF] px-6 py-16 text-center shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1E8D9]">
          <Package size={26} className="text-[#8B704B]" />
        </div>

        <h3 className="mt-4 text-base font-semibold text-[#292923]">
          No inventory found
        </h3>

        <p className="mt-1 text-sm text-[#777368]">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/60 bg-[#EAE7DF] shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left">
          <thead>
            <tr className="border-b border-[#D8D4CA] bg-[#E5E1D8]">
              {[
                "Product",
                "Category",
                "Type",
                "Available Stock",
                "Stock Status",
                "Product Status",
                "Last Updated",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#777368]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#D8D4CA]">
            {inventory.map((product) => (
              <InventoryRow
                key={product.id}
                product={product}
                onManageStock={onManageStock}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

