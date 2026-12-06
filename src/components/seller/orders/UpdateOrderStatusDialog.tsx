
"use client";

import { useEffect, useState } from "react";
import {
  X,
  Package,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

import type {
  OrderItemStatus,
  SellerOrder,
  SellerOrderItem,
} from "@/types/seller-order";

interface UpdateOrderStatusDialogProps {
  order: SellerOrder | null;
  isOpen: boolean;
  isUpdating: boolean;
  onClose: () => void;
  onSubmit: (
    orderItemId: string,
    status: OrderItemStatus,
  ) => void;
}

const allowedTransitions: Record<
  OrderItemStatus,
  OrderItemStatus[]
> = {
  PENDING: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const statusLabels: Record<OrderItemStatus, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const statusStyles: Record<OrderItemStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function UpdateOrderStatusDialog({
  order,
  isOpen,
  isUpdating,
  onClose,
  onSubmit,
}: UpdateOrderStatusDialogProps) {
  const [selectedItemId, setSelectedItemId] = useState("");
  const [selectedStatus, setSelectedStatus] =
    useState<OrderItemStatus | "">("");

  useEffect(() => {
    if (isOpen && order) {
      const firstUpdatableItem = order.items.find(
        (item) => allowedTransitions[item.status].length > 0,
      );

      setSelectedItemId(firstUpdatableItem?.id ?? "");
      setSelectedStatus("");
    } else {
      setSelectedItemId("");
      setSelectedStatus("");
    }
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const selectedItem = order.items.find(
    (item) => item.id === selectedItemId,
  );

  const availableStatuses = selectedItem
    ? allowedTransitions[selectedItem.status]
    : [];

  function handleItemChange(itemId: string) {
    setSelectedItemId(itemId);
    setSelectedStatus("");
  }

  function handleSubmit() {
    if (
      !selectedItem ||
      !selectedStatus ||
      isUpdating ||
      !availableStatuses.includes(selectedStatus)
    ) {
      return;
    }

    onSubmit(selectedItem.id, selectedStatus);
  }

  const updatableItems = order.items.filter(
    (item) => allowedTransitions[item.status].length > 0,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isUpdating) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-order-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E3DED3] bg-[#F3F0E8] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E3DED3] px-6 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#99958B]">
              Manage Order
            </p>

            <h2
              id="update-order-title"
              className="mt-1 text-lg font-bold text-[#292923]"
            >
              Update Item Status
            </h2>

            <p className="mt-1 text-xs text-[#88847B]">
              {order.orderNumber}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            aria-label="Close status dialog"
            className="rounded-lg p-2 text-[#77746C] transition hover:bg-[#EAE7DF] disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Information */}
          <div className="flex gap-3 rounded-xl border border-[#D9CCB8] bg-[#E9E1D3] p-4">
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0 text-[#8B7355]"
            />

            <p className="text-xs leading-5 text-[#625744]">
              Status updates apply only to the selected product.
              Other sellers' products and the customer's overall
              order status will not be changed.
            </p>
          </div>

          {updatableItems.length > 0 ? (
            <>
              {/* Item Selection */}
              <div>
                <label
                  htmlFor="order-item"
                  className="mb-2 block text-sm font-semibold text-[#55534C]"
                >
                  Select Product
                </label>

                <select
                  id="order-item"
                  value={selectedItemId}
                  onChange={(event) =>
                    handleItemChange(event.target.value)
                  }
                  disabled={isUpdating}
                  className="w-full rounded-xl border border-[#DEDAD1] bg-[#EAE7DF] px-4 py-3 text-sm text-[#292923] outline-none transition focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20 disabled:opacity-60"
                >
                  {updatableItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.productName} — {statusLabels[item.status]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Current Status */}
              {selectedItem && (
                <div className="rounded-xl border border-[#E3DED3] bg-[#EAE7DF] p-4">
                  <div className="flex items-center gap-2 text-xs text-[#88847B]">
                    <Package size={15} />
                    Current Status
                  </div>

                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[selectedItem.status]}`}
                  >
                    {statusLabels[selectedItem.status]}
                  </span>
                </div>
              )}

              {/* New Status */}
              <div>
                <label
                  htmlFor="new-order-status"
                  className="mb-2 block text-sm font-semibold text-[#55534C]"
                >
                  New Status
                </label>

                <select
                  id="new-order-status"
                  value={selectedStatus}
                  onChange={(event) =>
                    setSelectedStatus(
                      event.target.value as OrderItemStatus | "",
                    )
                  }
                  disabled={isUpdating || !selectedItem}
                  className="w-full rounded-xl border border-[#DEDAD1] bg-[#EAE7DF] px-4 py-3 text-sm text-[#292923] outline-none transition focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20 disabled:opacity-60"
                >
                  <option value="">Select new status</option>

                  {availableStatuses.map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </select>

                {availableStatuses.length === 0 && selectedItem && (
                  <p className="mt-2 text-xs text-[#88847B]">
                    No further status changes are available.
                  </p>
                )}
              </div>

              {/* Transition Preview */}
              {selectedItem && selectedStatus && (
                <div className="flex items-center justify-center gap-3 rounded-xl bg-[#EAE7DF] p-4">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[selectedItem.status]}`}
                  >
                    {statusLabels[selectedItem.status]}
                  </span>

                  <ArrowRight
                    size={17}
                    className="text-[#99958B]"
                  />

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[selectedStatus]}`}
                  >
                    {statusLabels[selectedStatus]}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-[#E3DED3] bg-[#EAE7DF] p-6 text-center">
              <Package
                size={28}
                className="mx-auto text-[#99958B]"
              />

              <p className="mt-3 text-sm font-semibold text-[#292923]">
                No items can be updated
              </p>

              <p className="mt-1 text-xs text-[#88847B]">
                All products in this order have reached a final status.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-[#E3DED3] px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            className="rounded-xl border border-[#DEDAD1] px-5 py-2.5 text-sm font-semibold text-[#77746C] transition hover:bg-[#EAE7DF] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={
              isUpdating ||
              !selectedItem ||
              !selectedStatus ||
              !availableStatuses.includes(selectedStatus)
            }
            className="flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#46443B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Updating...
              </>
            ) : (
              "Update Status"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
