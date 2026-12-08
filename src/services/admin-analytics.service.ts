
import "server-only";

import prisma from "@/lib/prisma";

const SIX_MONTHS_AGO = new Date();
SIX_MONTHS_AGO.setMonth(SIX_MONTHS_AGO.getMonth() - 5);
SIX_MONTHS_AGO.setDate(1);
SIX_MONTHS_AGO.setHours(0, 0, 0, 0);

export async function getAdminAnalytics() {
  const [
    totalCustomers,
    activeCustomers,
    suspendedCustomers,
    totalSellers,
    activeSellers,
    suspendedSellers,
    totalAdmins,
    totalStores,
    totalProducts,
    activeProducts,
    productsOnHold,
    archivedProducts,
    totalOrders,
    orderStatusGroups,
    revenueResult,
    monthlyOrders,
    recentOrders,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.user.count({
      where: { role: "CUSTOMER", status: "ACTIVE" },
    }),
    prisma.user.count({
      where: { role: "CUSTOMER", status: "SUSPENDED" },
    }),

    prisma.user.count({ where: { role: "SELLER" } }),
    prisma.user.count({
      where: { role: "SELLER", status: "ACTIVE" },
    }),
    prisma.user.count({
      where: { role: "SELLER", status: "SUSPENDED" },
    }),

    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.store.count(),

    prisma.product.count(),
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.product.count({ where: { status: "ON_HOLD" } }),
    prisma.product.count({ where: { status: "ARCHIVED" } }),

    prisma.order.count(),

    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),

    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { totalAmount: true },
    }),

    prisma.order.findMany({
      where: {
        status: { not: "CANCELLED" },
        createdAt: { gte: SIX_MONTHS_AGO },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    }),

    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalAmount: true,
        createdAt: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    }),
  ]);

  const orderStatuses = [
    "PENDING",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ] as const;

  const orderBreakdown = orderStatuses.map((status) => ({
    status,
    count:
      orderStatusGroups.find((item) => item.status === status)?._count
        ._all ?? 0,
  }));

  const monthlyRevenueMap = new Map<
    string,
    { revenue: number; orders: number }
  >();

  // Initialize all six months, including months with no orders.
  for (let i = 0; i < 6; i++) {
    const date = new Date(SIX_MONTHS_AGO);
    date.setMonth(SIX_MONTHS_AGO.getMonth() + i);

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}`;

    monthlyRevenueMap.set(key, {
      revenue: 0,
      orders: 0,
    });
  }

  for (const order of monthlyOrders) {
    const date = order.createdAt;
    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}`;

    const month = monthlyRevenueMap.get(key);

    if (month) {
      month.revenue += Number(order.totalAmount);
      month.orders += 1;
    }
  }

  const monthlyRevenue = Array.from(
    monthlyRevenueMap.entries(),
  ).map(([month, values]) => ({
    month,
    revenue: Number(values.revenue.toFixed(2)),
    orders: values.orders,
  }));

  return {
    statistics: {
      totalCustomers,
      activeCustomers,
      suspendedCustomers,
      totalSellers,
      activeSellers,
      suspendedSellers,
      totalAdmins,
      totalStores,
      totalProducts,
      activeProducts,
      productsOnHold,
      archivedProducts,
      totalOrders,
      totalRevenue: Number(
        revenueResult._sum.totalAmount ?? 0,
      ),
    },

    orderBreakdown,
    monthlyRevenue,

    recentOrders: recentOrders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      totalAmount: Number(order.totalAmount),
      createdAt: order.createdAt.toISOString(),
      user: order.user,
    })),
  };
}
