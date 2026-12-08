
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  ChartNoAxesCombined,
  Eye,
  Home,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Store,
  TrendingUp,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

interface SellerAnalytics {
  overview: {
    totalRevenue: number;
    totalOrders: number;
    productsSold: number;
    averageOrderValue: number;
  };
  currentMonth: {
    revenue: number;
    orders: number;
    productsSold: number;
  };
  monthlyRevenue: {
    month: string;
    revenue: number;
  }[];
  topProducts: {
    productId: string;
    productName: string;
    quantity: number;
    revenue: number;
  }[];
  recentOrders: {
    orderId: string;
    orderNumber: string;
    customerName: string;
    createdAt: string;
    total: number;
    items: number;
  }[];
  engagement: {
    impressions: number;
    productViews: number;
    addToCart: number;
    wishlistAdds: number;
  };
}

const navigation = [
  { label: "Home", href: "/", icon: Home },
  {
    label: "Dashboard",
    href: "/seller/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Analytics",
    href: "/seller/analytics",
    icon: ChartNoAxesCombined,
  },
  { label: "Products", href: "/seller/products", icon: Package },
  { label: "Inventory", href: "/seller/inventory", icon: Boxes },
  { label: "Orders", href: "/seller/orders", icon: ShoppingCart },
];

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-IN");

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0);
}

function formatNumber(value: number) {
  return numberFormatter.format(value || 0);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function MetricCard({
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
    <div className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-5 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#777368]">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#292923]">
            {value}
          </h3>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E8D9]">
          <Icon size={21} className="text-[#8B704B]" />
        </div>
      </div>

      <p className="mt-3 text-xs text-[#918B7E]">{description}</p>
    </div>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <h2 className="text-xl font-bold text-[#292923]">{title}</h2>
      <p className="mt-1 text-sm text-[#777368]">{description}</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[#D8D4CA] px-5 py-10 text-center">
      <p className="text-sm text-[#918B7E]">{message}</p>
    </div>
  );
}

export default function SellerAnalyticsPage() {
  const [analytics, setAnalytics] = useState<SellerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/analytics/seller", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load seller analytics.",
        );
      }

      setAnalytics(result.data as SellerAnalytics);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading analytics.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics, refreshKey]);

  const maxRevenue = Math.max(
    ...(analytics?.monthlyRevenue.map((item) => item.revenue) ?? [0]),
    1,
  );

  const engagementCards = [
    {
      title: "Impressions",
      value: analytics?.engagement.impressions ?? 0,
      icon: Eye,
    },
    {
      title: "Product Views",
      value: analytics?.engagement.productViews ?? 0,
      icon: Activity,
    },
    {
      title: "Add to Cart",
      value: analytics?.engagement.addToCart ?? 0,
      icon: ShoppingCart,
    },
    {
      title: "Wishlist Adds",
      value: analytics?.engagement.wishlistAdds ?? 0,
      icon: TrendingUp,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F3F0E8] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Navigation */}
        <nav className="flex flex-col gap-4 rounded-2xl border border-white/60 bg-[#EAE7DF] p-4 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff] sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#292923]"
          >
            <Store size={22} className="text-[#8B704B]" />
            AniBros
            <span className="text-xs font-medium text-[#918B7E]">
              Seller
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = item.label === "Analytics";

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#292923] text-white"
                      : "text-[#625D52] hover:bg-[#F3F0E8]"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Page heading */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-[#F1E8D9] px-4 py-1.5 text-xs font-semibold tracking-wide text-[#8B704B]">
              SELLER INSIGHTS
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#292923] sm:text-4xl">
              Sales Analytics
            </h1>

            <p className="mt-2 text-sm text-[#777368]">
              Monitor your store performance, revenue and customer engagement.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#292923] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#454538] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Analytics
          </button>
        </section>

        {/* Error */}
        {error && (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="font-semibold text-red-700">
              Failed to load analytics
            </p>
            <p className="mt-1 text-sm text-red-600">{error}</p>

            <button
              onClick={() => setRefreshKey((value) => value + 1)}
              className="mt-3 text-sm font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </section>
        )}

        {/* Loading */}
        {loading && !analytics && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse rounded-2xl bg-[#EAE7DF] shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]"
              />
            ))}
          </div>
        )}

        {/* Analytics content */}
        {analytics && (
          <>
            {/* Overview */}
            <section>
              <SectionHeading
                title="Performance Overview"
                description="Your delivered sales performance over the last six months."
              />

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  title="Total Revenue"
                  value={formatCurrency(analytics.overview.totalRevenue)}
                  description="Revenue from delivered items"
                  icon={IndianRupee}
                />

                <MetricCard
                  title="Total Orders"
                  value={formatNumber(analytics.overview.totalOrders)}
                  description="Orders with delivered items"
                  icon={ShoppingCart}
                />

                <MetricCard
                  title="Products Sold"
                  value={formatNumber(analytics.overview.productsSold)}
                  description="Total delivered quantities"
                  icon={Package}
                />

                <MetricCard
                  title="Average Order Value"
                  value={formatCurrency(
                    analytics.overview.averageOrderValue,
                  )}
                  description="Average delivered order value"
                  icon={TrendingUp}
                />
              </div>
            </section>

            {/* Current month */}
            <section className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-6 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
              <SectionHeading
                title="Current Month"
                description="Your delivered sales activity this month."
              />

              <div className="grid gap-6 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-[#777368]">Revenue</p>
                  <p className="mt-2 text-2xl font-bold text-[#292923]">
                    {formatCurrency(analytics.currentMonth.revenue)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-[#777368]">Orders</p>
                  <p className="mt-2 text-2xl font-bold text-[#292923]">
                    {formatNumber(analytics.currentMonth.orders)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-[#777368]">Products Sold</p>
                  <p className="mt-2 text-2xl font-bold text-[#292923]">
                    {formatNumber(analytics.currentMonth.productsSold)}
                  </p>
                </div>
              </div>
            </section>

            {/* Revenue chart */}
            <section className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-6 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
              <SectionHeading
                title="Revenue Trend"
                description="Monthly delivered revenue for the last six months."
              />

              {analytics.monthlyRevenue.length === 0 ||
              analytics.monthlyRevenue.every(
                (item) => item.revenue === 0,
              ) ? (
                <EmptyState message="No delivered revenue available for this period." />
              ) : (
                <div className="space-y-5">
                  <div className="flex h-64 items-end justify-around gap-3 border-b border-[#D8D4CA] px-2">
                    {analytics.monthlyRevenue.map((item) => {
                      const height =
                        item.revenue > 0
                          ? Math.max(
                              (item.revenue / maxRevenue) * 100,
                              4,
                            )
                          : 0;

                      return (
                        <div
                          key={item.month}
                          className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                        >
                          <span className="max-w-full truncate text-center text-[10px] font-semibold text-[#777368] sm:text-xs">
                            {item.revenue > 0
                              ? formatCurrency(item.revenue)
                              : ""}
                          </span>

                          <div className="flex h-[75%] w-full items-end justify-center">
                            <div
                              title={`${item.month}: ${formatCurrency(item.revenue)}`}
                              className="w-full max-w-16 rounded-t-lg bg-[#8B704B] transition-all duration-500 hover:bg-[#6F5738]"
                              style={{ height: `${height}%` }}
                            />
                          </div>

                          <span className="pb-2 text-xs font-medium text-[#777368]">
                            {item.month}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* Engagement */}
            <section>
              <SectionHeading
                title="Customer Engagement"
                description="How customers interact with your products."
              />

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {engagementCards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-5 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-[#777368]">
                          {card.title}
                        </p>

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1E8D9]">
                          <Icon
                            size={20}
                            className="text-[#8B704B]"
                          />
                        </div>
                      </div>

                      <p className="mt-4 text-2xl font-bold text-[#292923]">
                        {formatNumber(card.value)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Top products and recent orders */}
            <div className="grid gap-6 xl:grid-cols-2">
              {/* Top products */}
              <section className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-6 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
                <SectionHeading
                  title="Top-Selling Products"
                  description="Your best-performing products by quantity sold."
                />

                {analytics.topProducts.length === 0 ? (
                  <EmptyState message="No delivered product sales yet." />
                ) : (
                  <div className="space-y-4">
                    {analytics.topProducts.map((product, index) => (
                      <div
                        key={product.productId}
                        className="flex items-center gap-3 rounded-xl bg-[#F3F0E8] p-4"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E8D9] text-sm font-bold text-[#8B704B]">
                          #{index + 1}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#292923]">
                            {product.productName}
                          </p>
                          <p className="mt-1 text-xs text-[#918B7E]">
                            {formatNumber(product.quantity)} units sold
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-bold text-[#8B704B]">
                          {formatCurrency(product.revenue)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Recent orders */}
              <section className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-6 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-[#292923]">
                      Recent Orders
                    </h2>
                    <p className="mt-1 text-sm text-[#777368]">
                      Your latest delivered orders.
                    </p>
                  </div>

                  <Link
                    href="/seller/orders"
                    className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#8B704B] hover:text-[#6F5738]"
                  >
                    View all
                    <ArrowRight size={15} />
                  </Link>
                </div>

                {analytics.recentOrders.length === 0 ? (
                  <EmptyState message="No delivered orders available yet." />
                ) : (
                  <div className="space-y-3">
                    {analytics.recentOrders.map((order) => (
                      <div
                        key={order.orderId}
                        className="flex flex-col gap-2 rounded-xl bg-[#F3F0E8] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#292923]">
                            #{order.orderNumber}
                          </p>

                          <p className="mt-1 text-xs text-[#777368]">
                            {order.customerName}
                          </p>

                          <p className="mt-1 text-xs text-[#918B7E]">
                            {formatDate(order.createdAt)} ·{" "}
                            {formatNumber(order.items)} items
                          </p>
                        </div>

                        <p className="text-sm font-bold text-[#8B704B]">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D8D4CA] pt-5">
              <p className="text-xs text-[#918B7E]">
                Analytics are based on your store's delivered order items.
              </p>

              <Link
                href="/seller/dashboard"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#8B704B] hover:text-[#6F5738]"
              >
                Back to Dashboard
                <ArrowRight size={15} />
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
