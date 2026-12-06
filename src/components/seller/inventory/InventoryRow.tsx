
import { Package } from "lucide-react";
import type { InventoryProduct } from "@/types/seller-inventory";

interface InventoryRowProps {
  product: InventoryProduct;
  onManageStock: (product: InventoryProduct) => void;
}

export default function InventoryRow({
  product,
  onManageStock,
}: InventoryRowProps) {
  return (
    <tr className="transition hover:bg-white/20">
      {/* Product */}
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#D8D4CA] bg-[#F3F0E8]">
            {product.images[0]?.url ? (
              <img
                src={product.images[0].url}
                alt={product.images[0].alt || product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Package size={20} className="text-[#A29C90]" />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <p className="max-w-[220px] truncate text-sm font-semibold text-[#292923]">
              {product.name}
            </p>
            <p className="mt-1 text-xs text-[#918B7E]">
              {product.hasVariants
                ? `${product.variants.length} variants`
                : "No variants"}
            </p>
          </div>
        </div>
      </td>

      {/* Category */}
      <td className="px-5 py-4 text-sm text-[#625D52]">
        {product.category.name}
      </td>

      {/* Type */}
      <td className="px-5 py-4">
        <span className="rounded-lg bg-[#F1E8D9] px-2.5 py-1 text-xs font-medium text-[#806744]">
          {product.hasVariants ? "Variants" : "Simple"}
        </span>
      </td>

      {/* Available Stock */}
      <td className="px-5 py-4">
        <span className="text-sm font-semibold tabular-nums text-[#292923]">
          {product.availableStock.toLocaleString("en-IN")}
        </span>
        <span className="ml-1 text-xs text-[#918B7E]">units</span>
      </td>

      {/* Stock Status */}
      <td className="px-5 py-4">
        <StockStatusBadge status={product.stockStatus} />
      </td>

      {/* Product Status */}
      <td className="px-5 py-4">
        <ProductStatusBadge status={product.status} />
      </td>

      {/* Last Updated */}
      <td className="px-5 py-4 text-sm text-[#777368]">
        {new Date(product.updatedAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })}
      </td>

      {/* Action */}
      <td className="px-5 py-4">
        <button
          type="button"
          onClick={() => onManageStock(product)}
          className="whitespace-nowrap rounded-xl bg-[#292923] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#454538]"
        >
          Manage Stock
        </button>
      </td>
    </tr>
  );
}

function StockStatusBadge({
  status,
}: {
  status: InventoryProduct["stockStatus"];
}) {
  const styles = {
    IN_STOCK: "bg-emerald-100 text-emerald-700",
    LOW_STOCK: "bg-amber-100 text-amber-700",
    OUT_OF_STOCK: "bg-red-100 text-red-700",
  };

  const labels = {
    IN_STOCK: "In Stock",
    LOW_STOCK: "Low Stock",
    OUT_OF_STOCK: "Out of Stock",
  };

  return (
    <span
      className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function ProductStatusBadge({
  status,
}: {
  status: InventoryProduct["status"];
}) {
  const styles = {
    ACTIVE: "bg-emerald-100 text-emerald-700",
    ON_HOLD: "bg-amber-100 text-amber-700",
    ARCHIVED: "bg-gray-200 text-gray-600",
  };

  const labels = {
    ACTIVE: "Active",
    ON_HOLD: "On Hold",
    ARCHIVED: "Archived",
  };

  return (
    <span
      className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
