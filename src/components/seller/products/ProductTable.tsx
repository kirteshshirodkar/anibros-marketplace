
import {
  Archive,
  ImageOff,
  MoreHorizontal,
  Pencil,
} from "lucide-react";

import type { SellerProduct } from "@/types/seller-product";

interface ProductTableProps {
  products: SellerProduct[];
  onEdit: (product: SellerProduct) => void;
  onDelete: (product: SellerProduct) => void;
}

function StatusBadge({ status }: { status: SellerProduct["status"] }) {
  const styles = {
    ACTIVE: "bg-emerald-100 text-emerald-800",
    ON_HOLD: "bg-amber-100 text-amber-800",
    ARCHIVED: "bg-stone-200 text-stone-700",
  };

  const labels = {
    ACTIVE: "Active",
    ON_HOLD: "On Hold",
    ARCHIVED: "Archived",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export default function ProductTable({
  products,
  onEdit,
  onDelete,
}: ProductTableProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-white/60 bg-[#EAE7DF] px-6 py-16 text-center shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3F0E8] text-[#B69A70]">
          <ImageOff size={25} />
        </div>

        <h3 className="mt-4 font-semibold text-[#292923]">
          No products found
        </h3>

        <p className="mt-1 text-sm text-[#777368]">
          Try changing your filters or add a new product.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border border-white/60 bg-[#EAE7DF] shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff] lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="border-b border-[#D8D2C6] bg-[#E3DFD6]">
              <tr className="text-xs uppercase tracking-wider text-[#777368]">
                <th className="px-5 py-4 font-semibold">Product</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Price</th>
                <th className="px-5 py-4 font-semibold">Stock</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#D8D2C6]">
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="transition hover:bg-white/30"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F3F0E8]">
                        {product.images[0]?.url ? (
                          <img
                            src={product.images[0].url}
                            alt={product.images[0].alt ?? product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#B69A70]">
                            <ImageOff size={19} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="max-w-[230px] truncate text-sm font-semibold text-[#292923]">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-[#918B7F]">
                          {product.variants.length} variants
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-[#625E55]">
                    {product.category.name}
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-[#292923]">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-sm font-medium ${
                        product.stock === 0
                          ? "text-red-600"
                          : product.stock <= 5
                            ? "text-amber-700"
                            : "text-[#625E55]"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={product.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        title="Edit product"
                        className="rounded-lg p-2 text-[#777368] transition hover:bg-[#F3F0E8] hover:text-[#8B704B]"
                      >
                        <Pencil size={17} />
                      </button>

                      {product.status !== "ARCHIVED" && (
                        <button
                          type="button"
                          onClick={() => onDelete(product)}
                          title="Archive product"
                          className="rounded-lg p-2 text-[#777368] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Archive size={17} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile product cards */}
      <div className="grid gap-3 lg:hidden">
        {products.map((product) => (
          <div
            key={product.id}
            className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-4 shadow-[4px_4px_12px_#d8d5ce,-4px_-4px_12px_#ffffff]"
          >
            <div className="flex gap-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3F0E8]">
                {product.images[0]?.url ? (
                  <img
                    src={product.images[0].url}
                    alt={product.images[0].alt ?? product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#B69A70]">
                    <ImageOff size={22} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#292923]">
                  {product.name}
                </p>
                <p className="mt-1 text-xs text-[#777368]">
                  {product.category.name}
                </p>
                <p className="mt-2 font-semibold text-[#292923]">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </p>
              </div>

              <div className="flex flex-col items-end justify-between">
                <StatusBadge status={product.status} />
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(product)}
                    aria-label="Edit product"
                    className="rounded-lg p-2 text-[#777368] hover:bg-[#F3F0E8]"
                  >
                    <Pencil size={16} />
                  </button>

                  {product.status !== "ARCHIVED" && (
                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      aria-label="Archive product"
                      className="rounded-lg p-2 text-[#777368] hover:bg-red-50 hover:text-red-600"
                    >
                      <Archive size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 flex justify-between border-t border-[#D8D2C6] pt-3 text-xs text-[#777368]">
              <span>Stock: {product.stock}</span>
              <span>{product.variants.length} variants</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
