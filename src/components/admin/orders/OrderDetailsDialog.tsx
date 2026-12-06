"use client";

import { X } from "lucide-react";
import type { AdminOrder } from "./OrderRow";

interface OrderDetailsDialogProps {
  order: AdminOrder | null;
  onClose: () => void;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-violet-50 text-violet-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
};

export default function OrderDetailsDialog({
  order,
  onClose,
}: OrderDetailsDialogProps) {
  if (!order) return null;

  const address = order.address;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-dialog-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <div>
            <h2
              id="order-dialog-title"
              className="text-lg font-semibold text-gray-900"
            >
              Order Details
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {order.orderNumber}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
            aria-label="Close order details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Order summary */}
          <section className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-gray-500">Order Status</p>
              <span
                className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[order.status] ?? "bg-gray-100 text-gray-700"}`}
              >
                {order.status.replace("_", " ")}
              </span>
            </div>

            <div>
              <p className="text-xs text-gray-500">Order Total</p>
              <p className="mt-2 text-base font-semibold text-gray-900">
                {formatCurrency(order.totalAmount)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Order Date</p>
              <p className="mt-2 text-sm font-medium text-gray-900">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </section>

          {/* Customer */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              Customer Information
            </h3>

            <div className="rounded-xl border border-gray-200 p-4">
              <p className="text-sm font-medium text-gray-900">
                {order.user.name || "Unnamed customer"}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {order.user.email}
              </p>
            </div>
          </section>

          {/* Shipping address */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              Shipping Address
            </h3>

            <div className="rounded-xl border border-gray-200 p-4 text-sm text-gray-600">
              {address ? (
                <>
                  <p className="font-medium text-gray-900">
                    {address.fullName}
                  </p>
                  <p className="mt-1">{address.phone}</p>
                  <p className="mt-2">{address.line1}</p>
                  {address.line2 && <p>{address.line2}</p>}
                  <p>
                    {address.city}, {address.state} - {address.postalCode}
                  </p>
                  <p>{address.country}</p>
                </>
              ) : (
                <p>Shipping address not available.</p>
              )}
            </div>
          </section>

          {/* Order items */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              Order Items ({order.itemCount})
            </h3>

            <div className="overflow-hidden rounded-xl border border-gray-200">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[550px] text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">
                        Product
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">
                        Seller
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">
                        Quantity
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500">
                        Unit Price
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {order.items.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t border-gray-100"
                      >
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {item.productName}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {item.store.name}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {item.quantity}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-900">
                          {formatCurrency(item.unitPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>

        <div className="flex justify-end border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}