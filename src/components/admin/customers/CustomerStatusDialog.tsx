
"use client";

import { AlertTriangle, X } from "lucide-react";
import type { Customer } from "./CustomerRow";

interface CustomerStatusDialogProps {
  customer: Customer | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function CustomerStatusDialog({
  customer,
  loading,
  onClose,
  onConfirm,
}: CustomerStatusDialogProps) {
  if (!customer) return null;

  const isActive = customer.status === "ACTIVE";
  const nextStatus = isActive ? "SUSPENDED" : "ACTIVE";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-dialog-title"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100">
            <AlertTriangle
              size={22}
              className="text-amber-700"
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        <h2
          id="customer-dialog-title"
          className="mt-4 text-lg font-semibold text-gray-900"
        >
          {isActive ? "Suspend Customer?" : "Restore Customer?"}
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Are you sure you want to{" "}
          {isActive ? "suspend" : "restore"}{" "}
          <span className="font-semibold text-gray-900">
            {customer.name || customer.email}
          </span>
          ?
          {isActive
            ? " This customer will no longer be able to access their account."
            : " This customer will regain access to their account."}
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${
              isActive
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {loading
              ? "Please wait..."
              : `Yes, ${nextStatus === "SUSPENDED" ? "Suspend" : "Restore"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
