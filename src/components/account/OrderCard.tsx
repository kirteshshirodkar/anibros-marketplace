import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Package } from "lucide-react";
import type { CustomerOrder } from "@/types/order";
import OrderStatusBadge from "./OrderStatusBadge";

interface OrderCardProps {
  order: CustomerOrder;
}

export default function OrderCard({ order }: OrderCardProps) {
  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(order.createdAt));

  const formattedTotal = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(order.totalAmount));

  return (
    <article className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-5 shadow-[6px_6px_14px_#ded8ce,-6px_-6px_14px_#ffffff] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8C887F]">
            Order number
          </p>
          <h2 className="mt-1 break-all text-lg font-semibold text-[#292923]">
            {order.orderNumber}
          </h2>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-5 grid gap-4 border-y border-[#EAE3D7] py-5 sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#A7835B]" />
          <div>
            <p className="text-xs text-[#8C887F]">Order date</p>
            <p className="mt-1 text-sm font-medium text-[#292923]">
              {formattedDate}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Package className="mt-0.5 h-4 w-4 shrink-0 text-[#A7835B]" />
          <div>
            <p className="text-xs text-[#8C887F]">Items</p>
            <p className="mt-1 text-sm font-medium text-[#292923]">
              {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A7835B]" />
          <div>
            <p className="text-xs text-[#8C887F]">Delivering to</p>
            <p className="mt-1 text-sm font-medium text-[#292923]">
              {order.address.city}, {order.address.state}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-[#8C887F]">Order total</p>
          <p className="mt-1 text-xl font-semibold text-[#292923]">
            {formattedTotal}
          </p>
        </div>

        <Link
          href={`/orders/${order.id}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-5 py-3 text-sm font-medium text-[#F5F1E8] transition hover:bg-[#45453D]"
        >
          View Order
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}