"use client";

import { Eye } from "lucide-react";

export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface AdminOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  itemCount: number;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
  address: {
    fullName: string;
    phone: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  } | null;
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    status: OrderStatus;
    store: {
      id: string;
      name: string;
    };
  }[];
}

interface OrderRowProps {
  order: AdminOrder;
  onView: (order: AdminOrder) => void;
}

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-600/20",
  PROCESSING: "bg-blue-50 text-blue-700 ring-blue-600/20",
  SHIPPED: "bg-violet-50 text-violet-700 ring-violet-600/20",
  DELIVERED: "bg-green-50 text-green-700 ring-green-600/20",
  CANCELLED: "bg-red-50 text-red-700 ring-red-600/20",
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function OrderRow({ order, onView }: OrderRowProps) {
  return (
    <tr className="border-b border-gray-100 transition hover:bg-gray-50/70">
      <td className="whitespace-nowrap px-5 py-4">
        <p className="text-sm font-semibold text-gray-900">
          {order.orderNumber}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-medium text-gray-900">
          {order.user.name || "Unnamed customer"}
        </p>
        <p className="mt-1 text-xs text-gray-500">{order.user.email}</p>
      </td>

      <td className="whitespace-nowrap px-5 py-4">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[order.status]}`}
        >
          {order.status.replace("_", " ")}
        </span>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-gray-900">
        {formatCurrency(order.totalAmount)}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
        {formatDate(order.createdAt)}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right">
        <button
          type="button"
          onClick={() => onView(order)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
        >
          <Eye size={15} />
          View
        </button>
      </td>
    </tr>
  );
}