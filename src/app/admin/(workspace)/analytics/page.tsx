
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Store,
  Package,
  ShoppingCart,
  IndianRupee,
  TrendingUp,
  RefreshCw,
  ChartNoAxesCombined,
} from "lucide-react";

interface Statistics {
  totalCustomers: number;
  activeCustomers: number;
  suspendedCustomers: number;
  totalSellers: number;
  activeSellers: number;
  suspendedSellers: number;
  totalAdmins: number;
  totalStores: number;
  totalProducts: number;
  activeProducts: number;
  productsOnHold: number;
  archivedProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

interface OrderBreakdown {
  status: string;
  count: number;
}

interface MonthlyRevenue {
  month: string;
  revenue: number;
  orders: number;
}

interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  user: {
    name: string | null;
    email: string;
  };
}

interface AnalyticsResponse {
  success: boolean;
  statistics: Statistics;
  orderBreakdown: OrderBreakdown[];
  monthlyRevenue: MonthlyRevenue[];
  recentOrders: RecentOrder[];
}

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-IN");

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function formatNumber(value: number) {
  return numberFormatter.format(value);
}

function formatMonth(value: string) {
  const [year, month] = value.split("-").map(Number);

  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
    month: "short",
    year: "2-digit",
  });
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case "DELIVERED":
      return "bg-green-100 text-green-800";
    case "CANCELLED":
      return "bg-red-100 text-red-800";
    case "SHIPPED":
      return "bg-blue-100 text-blue-800";
    case "PROCESSING":
      return "bg-amber-100 text-amber-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function AnalyticsSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-64 rounded-lg bg-[#E2DED4]" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl bg-[#EAE7DF]"
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-80 rounded-2xl bg-[#EAE7DF]" />
        <div className="h-80 rounded-2xl bg-[#EAE7DF]" />
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] p-5 shadow-[5px_5px_12px_#d8d4ca,-5px_-5px_12px_#ffffff]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#777368]">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold text-[#292923]">
            {value}
          </h3>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1E8D9] text-[#8B704B]">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-xs text-[#777368]">
        {description}
      </p>
    </div>
  );
}

function RevenueChart({
  data,
}: {
  data: MonthlyRevenue[];
}) {
  const maxRevenue = Math.max(
    ...data.map((item) => item.revenue),
    1,
  );

  return (
    <section className="rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] p-5 shadow-sm sm:p-6">
      <div className="mb-7">
        <h2 className="text-lg font-semibold text-[#292923]">
          Revenue Overview
        </h2>

        <p className="mt-1 text-sm text-[#777368]">
          Monthly order value excluding cancelled orders
        </p>
      </div>

      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#777368]">
          No revenue data available.
        </p>
      ) : (
        <div className="flex h-64 items-end gap-3 sm:gap-5">
          {data.map((item) => {
            const height =
              item.revenue > 0
                ? Math.max((item.revenue / maxRevenue) * 100, 4)
                : 2;

            return (
              <div
                key={item.month}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              >
                <div className="mb-2 text-center">
                  <p className="text-[10px] font-semibold text-[#292923] sm:text-xs">
                    {item.revenue > 0
                      ? formatCurrency(item.revenue)
                      : "—"}
                  </p>
                </div>

                <div className="flex h-[75%] w-full items-end justify-center">
                  <div
                    title={`${formatCurrency(item.revenue)} · ${item.orders} orders`}
                    className="w-full max-w-12 rounded-t-lg bg-[#8B704B] transition-all hover:bg-[#6F5738]"
                    style={{ height: `${height}%` }}
                  />
                </div>

                <p className="mt-3 text-[10px] font-medium text-[#777368] sm:text-xs">
                  {formatMonth(item.month)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function OrderStatusChart({
  data,
}: {
  data: OrderBreakdown[];
}) {
  const total = data.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  const statusColors: Record<string, string> = {
    PENDING: "bg-amber-500",
    PROCESSING: "bg-orange-500",
    SHIPPED: "bg-blue-500",
    DELIVERED: "bg-green-600",
    CANCELLED: "bg-red-500",
  };

  return (
    <section className="rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] p-5 shadow-sm sm:p-6">
      <div className="mb-7">
        <h2 className="text-lg font-semibold text-[#292923]">
          Order Status Breakdown
        </h2>

        <p className="mt-1 text-sm text-[#777368]">
          Distribution of marketplace orders
        </p>
      </div>

      {total === 0 ? (
        <p className="py-16 text-center text-sm text-[#777368]">
          No orders available.
        </p>
      ) : (
        <>
          <div className="mb-8">
            <div className="mb-3 flex h-4 overflow-hidden rounded-full bg-[#D8D4CA]">
              {data.map((item) => (
                <div
                  key={item.status}
                  className={statusColors[item.status] || "bg-gray-400"}
                  style={{
                    width: `${(item.count / total) * 100}%`,
                  }}
                  title={`${item.status}: ${item.count}`}
                />
              ))}
            </div>

            <p className="text-sm text-[#777368]">
              <span className="text-xl font-bold text-[#292923]">
                {formatNumber(total)}
              </span>{" "}
              total orders
            </p>
          </div>

          <div className="space-y-4">
            {data.map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-3 w-3 rounded-full ${
                      statusColors[item.status] || "bg-gray-400"
                    }`}
                  />

                  <span className="text-sm text-[#555247]">
                    {item.status.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[#292923]">
                    {formatNumber(item.count)}
                  </span>

                  <span className="w-12 text-right text-xs text-[#777368]">
                    {((item.count / total) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function RecentOrders({
  orders,
}: {
  orders: RecentOrder[];
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8D4CA] p-5">
        <div>
          <h2 className="text-lg font-semibold text-[#292923]">
            Recent Orders
          </h2>

          <p className="mt-1 text-sm text-[#777368]">
            Latest marketplace transactions
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <p className="p-8 text-center text-sm text-[#777368]">
          No recent orders found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-[#F1E8D9] text-xs uppercase tracking-wide text-[#777368]">
              <tr>
                <th className="px-5 py-4 font-semibold">Order</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
                <th className="px-5 py-4 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#D8D4CA]">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-[#F1EDE4]"
                >
                  <td className="px-5 py-4 font-semibold text-[#292923]">
                    {order.orderNumber}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium text-[#292923]">
                      {order.user.name || "Customer"}
                    </p>

                    <p className="text-xs text-[#777368]">
                      {order.user.email}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-[#777368]">
                    {formatDate(order.createdAt)}
                  </td>

                  <td className="px-5 py-4 font-semibold text-[#292923]">
                    {formatCurrency(order.totalAmount)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                        order.status,
                      )}`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] =
    useState<AnalyticsResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchAnalytics() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/analytics/admin", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch analytics.",
          );
        }

        setAnalytics(result);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchAnalytics();

    return () => controller.abort();
  }, [refreshKey]);

  if (loading) {
    return <AnalyticsSkeleton />;
  }

  if (error || !analytics) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-800">
          Unable to load analytics
        </h2>

        <p className="mt-1 text-sm text-red-700">
          {error || "Analytics data is unavailable."}
        </p>

        <button
          onClick={() => setRefreshKey((value) => value + 1)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  const stats = analytics.statistics;

  const cards = [
    {
      title: "Total Customers",
      value: formatNumber(stats.totalCustomers),
      description: `${formatNumber(stats.activeCustomers)} active customers`,
      icon: Users,
    },
    {
      title: "Total Sellers",
      value: formatNumber(stats.totalSellers),
      description: `${formatNumber(stats.activeSellers)} active sellers`,
      icon: Store,
    },
    {
      title: "Total Products",
      value: formatNumber(stats.totalProducts),
      description: `${formatNumber(stats.activeProducts)} active products`,
      icon: Package,
    },
    {
      title: "Total Orders",
      value: formatNumber(stats.totalOrders),
      description: "All marketplace orders",
      icon: ShoppingCart,
    },
    {
      title: "Order Value",
      value: formatCurrency(stats.totalRevenue),
      description: "Excluding cancelled orders",
      icon: IndianRupee,
    },
    {
      title: "Total Stores",
      value: formatNumber(stats.totalStores),
      description: "Registered marketplace stores",
      icon: Store,
    },
    {
      title: "Products On Hold",
      value: formatNumber(stats.productsOnHold),
      description: "Products requiring moderation",
      icon: TrendingUp,
    },
    {
      title: "Administrators",
      value: formatNumber(stats.totalAdmins),
      description: "Registered admin accounts",
      icon: ChartNoAxesCombined,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#292923]">
            Marketplace Analytics
          </h1>

          <p className="mt-1 text-sm text-[#777368]">
            Monitor marketplace growth, revenue and order activity.
          </p>
        </div>

        <button
          onClick={() => setRefreshKey((value) => value + 1)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D8D4CA] bg-[#EAE7DF] px-4 py-2.5 text-sm font-medium text-[#55452F] transition hover:bg-[#F1E8D9]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-[#292923]">
            Marketplace Statistics
          </h2>

          <p className="text-sm text-[#777368]">
            Overall performance of your marketplace.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <RevenueChart data={analytics.monthlyRevenue} />
        <OrderStatusChart data={analytics.orderBreakdown} />
      </section>

      <RecentOrders orders={analytics.recentOrders} />
    </div>
  );
}
