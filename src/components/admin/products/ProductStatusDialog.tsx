
"use client";

import { AlertTriangle, X } from "lucide-react";
import type { Product } from "./ProductRow";

interface ProductStatusDialogProps {
  product: Product | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ProductStatusDialog({
  product,
  loading,
  onClose,
  onConfirm,
}: ProductStatusDialogProps) {
  if (!product) return null;

  const isPlacingOnHold = product.status === "ACTIVE";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-full p-3 ${
                isPlacingOnHold
                  ? "bg-amber-100 text-amber-600"
                  : "bg-green-100 text-green-600"
              }`}
            >
              <AlertTriangle size={22} />
            </div>

            <div>
              <h2
                id="product-dialog-title"
                className="text-lg font-semibold text-gray-900"
              >
                {isPlacingOnHold
                  ? "Place Product On Hold"
                  : "Restore Product"}
              </h2>

              <p className="text-sm text-gray-500">
                Confirm product moderation action
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 space-y-3 text-sm text-gray-600">
          <p>
            Are you sure you want to{" "}
            <strong>
              {isPlacingOnHold ? "place on hold" : "restore"}
            </strong>{" "}
            this product?
          </p>

          <div className="rounded-lg bg-gray-50 p-3">
            <p className="font-semibold text-gray-900">
              {product.name}
            </p>
            <p className="mt-1">
              <strong>Store:</strong>{" "}
              {product.store?.name ?? "Unknown Store"}
            </p>
            <p className="mt-1">
              <strong>Seller:</strong>{" "}
              {product.store?.owner?.name ||
                product.store?.owner?.email ||
                "Unknown Seller"}
            </p>
          </div>

          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
            {isPlacingOnHold
              ? "This product will be placed on hold and will no longer be available as an active product."
              : "This product will return to active status and may become available to customers."}
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 ${
              isPlacingOnHold
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {loading
              ? "Updating..."
              : isPlacingOnHold
                ? "Place On Hold"
                : "Restore Product"}
          </button>
        </div>
      </div>
    </div>
  );
}
