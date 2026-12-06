
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Store,
  Package,
  ShoppingCart,
  IndianRupee,
  UserCheck,
  PackageCheck,
  PauseCircle,
} from "lucide-react";

import StatCard from "./StatCard";
import RecentOrders from "./RecentOrders";

interface DashboardStatistics {
  totalCustomers: number;
  activeCustomers: number;
  suspendedCustomers: number;
  totalSellers: number;
  activeSellers: number;
  suspendedSellers: number;
  totalProducts: number;
  activeProducts: number;
  productsOnHold: number;
  totalOrders: number;
  totalRevenue: number;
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

interface DashboardResponse {
  success: boolean;
  statistics: DashboardStatistics;
  recentOrders: RecentOrder[];
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-56 rounded bg-gray-200" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-xl border border-gray-200 bg-white"
          />
        ))}
      </div>

      <div className="h-80 rounded-xl border border-gray-200 bg-white" />
    </div>
  );
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] =
    useState<DashboardResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchDashboard() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/admin/dashboard", {
          method: "GET",
          credentials: "include",
          signal: controller.signal,
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load dashboard",
          );
        }

        setDashboard(result);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => controller.abort();
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !dashboard) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-800">
          Unable to load dashboard
        </h2>

        <p className="mt-1 text-sm text-red-600">
          {error || "Dashboard data is unavailable."}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
        >
          Try again
        </button>
      </div>
    );
  }

  const stats = dashboard.statistics;

  const statCards = [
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
      description: "Orders across the marketplace",
      icon: ShoppingCart,
    },
    {
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      description: "Order value excluding cancelled orders",
      icon: IndianRupee,
    },
    {
      title: "Active Customers",
      value: formatNumber(stats.activeCustomers),
      description: `${formatNumber(stats.suspendedCustomers)} suspended customers`,
      icon: UserCheck,
    },
    {
      title: "Active Sellers",
      value: formatNumber(stats.activeSellers),
      description: `${formatNumber(stats.suspendedSellers)} suspended sellers`,
      icon: Store,
    },
    {
      title: "Active Products",
      value: formatNumber(stats.activeProducts),
      description: "Products currently active",
      icon: PackageCheck,
    },
    {
      title: "Products On Hold",
      value: formatNumber(stats.productsOnHold),
      description: "Products requiring moderation",
      icon: PauseCircle,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Dashboard Overview
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Monitor your marketplace performance and activity.
        </p>
      </div>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Marketplace Statistics
          </h2>
          <p className="text-sm text-gray-500">
            An overview of your marketplace metrics.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statCards.map((stat) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              description={stat.description}
              icon={stat.icon}
            />
          ))}
        </div>
      </section>

      <RecentOrders orders={dashboard.recentOrders} />
    </div>
  );
}
