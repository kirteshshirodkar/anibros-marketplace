
"use client";

import { AlertTriangle, X } from "lucide-react";
import type { Seller } from "./SellerRow";

interface SellerStatusDialogProps {
  seller: Seller | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function SellerStatusDialog({
  seller,
  loading,
  onClose,
  onConfirm,
}: SellerStatusDialogProps) {
  if (!seller) return null;

  const isSuspending = seller.status === "ACTIVE";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="seller-dialog-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-full p-3 ${
                isSuspending
                  ? "bg-red-100 text-red-600"
                  : "bg-green-100 text-green-600"
              }`}
            >
              <AlertTriangle size={22} />
            </div>

            <div>
              <h2
                id="seller-dialog-title"
                className="text-lg font-semibold text-gray-900"
              >
                {isSuspending ? "Suspend Seller" : "Restore Seller"}
              </h2>
              <p className="text-sm text-gray-500">
                Confirm account status change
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
              {isSuspending ? "suspend" : "restore"}
            </strong>{" "}
            <strong className="text-gray-900">
              {seller.name || seller.email}
            </strong>
            ?
          </p>

          <div className="rounded-lg bg-gray-50 p-3">
            <p>
              <strong>Seller:</strong> {seller.email}
            </p>
            <p className="mt-1">
              <strong>Store:</strong>{" "}
              {seller.store?.name ?? "No associated store"}
            </p>
          </div>

          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
            {isSuspending
              ? "The seller account and associated store will both be suspended. The seller will no longer be able to use seller features."
              : "The seller account and associated store will both be restored to active status."}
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
              isSuspending
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {loading
              ? "Updating..."
              : isSuspending
                ? "Suspend Seller"
                : "Restore Seller"}
          </button>
        </div>
      </div>
    </div>
  );
}
