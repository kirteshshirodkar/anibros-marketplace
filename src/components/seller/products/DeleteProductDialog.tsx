
"use client";

import { Archive, Loader2, X } from "lucide-react";

import type { SellerProduct } from "@/types/seller-product";

interface DeleteProductDialogProps {
  product: SellerProduct;
  isArchiving: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteProductDialog({
  product,
  isArchiving,
  onClose,
  onConfirm,
}: DeleteProductDialogProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isArchiving
        ) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-3xl border border-white/50 bg-[#F3F0E8] p-6 shadow-2xl sm:p-8">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-[#EAE1D2] text-[#9B8058]">
            <Archive size={23} />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isArchiving}
            aria-label="Close dialog"
            className="rounded-full p-2 text-[#777368] transition hover:bg-[#E5E1D8] disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        {/* Content */}
        <h2 className="text-xl font-semibold text-[#292923]">
          Archive Product?
        </h2>

        <p className="mt-3 text-sm leading-6 text-[#777368]">
          Are you sure you want to archive{" "}
          <span className="font-semibold text-[#292923]">
            {product.name}
          </span>
          ?
        </p>

        <div className="mt-4 rounded-xl border border-[#DCD8CE] bg-[#EAE7DF] p-4">
          <p className="text-sm leading-6 text-[#625F55]">
            This product will no longer be available for customers.
            It will remain in your records and can be reviewed later.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isArchiving}
            className="rounded-xl border border-[#D1CCBF] px-5 py-3 text-sm font-medium text-[#625F55] transition hover:bg-[#EAE7DF] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isArchiving}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#454439] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isArchiving ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Archiving...
              </>
            ) : (
              <>
                <Archive size={16} />
                Archive Product
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
