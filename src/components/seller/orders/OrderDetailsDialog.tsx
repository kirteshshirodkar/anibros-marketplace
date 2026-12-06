
"use client";

import {
  X,
  UserRound,
  Mail,
  CalendarDays,
  Package,
  IndianRupee,
  ShoppingBag,
} from "lucide-react";

import type {
  SellerOrder,
  SellerOrderStatus,
} from "@/types/seller-order";

interface OrderDetailsDialogProps {
  order: SellerOrder | null;
  isOpen: boolean;
  onClose: () => void;
}

const statusStyles: Record<SellerOrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
  MIXED: "bg-purple-100 text-purple-800",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function formatStatus(status: string) {
  return status === "MIXED"
    ? "Mixed Status"
    : status.charAt(0) + status.slice(1).toLowerCase();
}

function formatCurrency(value: string) {
  return `₹${Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function OrderDetailsDialog({
  order,
  isOpen,
  onClose,
}: OrderDetailsDialogProps) {
  if (!isOpen || !order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-details-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E3DED3] bg-[#F3F0E8] shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E3DED3] bg-[#F3F0E8] px-6 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#99958B]">
              Order Details
            </p>

            <h2
              id="order-details-title"
              className="mt-1 text-xl font-bold text-[#292923]"
            >
              {order.orderNumber}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="rounded-lg p-2 text-[#77746C] transition hover:bg-[#EAE7DF] hover:text-[#292923]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Order Information */}
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E3DED3] bg-[#EAE7DF] p-4">
              <div className="flex items-center gap-2 text-[#88847B]">
                <CalendarDays size={17} />
                <span className="text-xs font-medium">Order Date</span>
              </div>

              <p className="mt-2 text-sm font-semibold text-[#292923]">
                {formatDate(order.createdAt)}
              </p>
            </div>

            <div className="rounded-xl border border-[#E3DED3] bg-[#EAE7DF] p-4">
              <div className="flex items-center gap-2 text-[#88847B]">
                <ShoppingBag size={17} />
                <span className="text-xs font-medium">Your Order Status</span>
              </div>

              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[order.status]}`}
              >
                {formatStatus(order.status)}
              </span>
            </div>
          </section>

          {/* Customer Information */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-[#292923]">
              Customer Information
            </h3>

            <div className="rounded-xl border border-[#E3DED3] bg-[#EAE7DF] p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[#E9E1D3] p-3">
                  <UserRound size={20} className="text-[#8B7355]" />
                </div>

                <div>
                  <p className="font-semibold text-[#292923]">
                    {order.customer.name}
                  </p>

                  <p className="text-xs text-[#88847B]">
                    Customer
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-[#77746C]">
                <Mail size={16} />
                {order.customer.email}
              </div>
            </div>
          </section>

          {/* Order Items */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#292923]">
                Your Products
              </h3>

              <span className="text-xs text-[#88847B]">
                {order.itemCount} items
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#E3DED3]">
              <div className="divide-y divide-[#E3DED3]">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 bg-[#EAE7DF] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-[#F3F0E8] p-2">
                        <Package
                          size={19}
                          className="text-[#8B7355]"
                        />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[#292923]">
                          {item.productName}
                        </p>

                        <p className="mt-1 text-xs text-[#88847B]">
                          {formatCurrency(item.unitPrice)} × {item.quantity}
                        </p>

                        <span
                          className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[item.status]}`}
                        >
                          {formatStatus(item.status)}
                        </span>
                      </div>
                    </div>

                    <p className="flex items-center gap-1 text-sm font-bold text-[#292923]">
                      <IndianRupee size={14} />
                      {Number(item.subtotal).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Seller Subtotal */}
          <div className="rounded-xl border border-[#D9CCB8] bg-[#E9E1D3] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#77746C]">
                Your Subtotal
              </span>

              <span className="text-xl font-bold text-[#292923]">
                {formatCurrency(order.sellerSubtotal)}
              </span>
            </div>

            <p className="mt-2 text-xs text-[#88847B]">
              This amount includes only the products sold by your store.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#E3DED3] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#292923] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#46443B]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
