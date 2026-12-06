
import prisma from "@/lib/prisma";

export async function getAdminDashboardStats() {
  const [
    totalCustomers,
    activeCustomers,
    suspendedCustomers,

    totalSellers,
    activeSellers,
    suspendedSellers,

    totalProducts,
    activeProducts,
    productsOnHold,

    totalOrders,
    revenue,
    recentOrders,
  ] = await Promise.all([
    // Customers
    prisma.user.count({
      where: { role: "CUSTOMER" },
    }),

    prisma.user.count({
      where: {
        role: "CUSTOMER",
        status: "ACTIVE",
      },
    }),

    prisma.user.count({
      where: {
        role: "CUSTOMER",
        status: "SUSPENDED",
      },
    }),

    // Sellers
    prisma.user.count({
      where: { role: "SELLER" },
    }),

    prisma.user.count({
      where: {
        role: "SELLER",
        status: "ACTIVE",
        store: {
          is: { status: "ACTIVE" },
        },
      },
    }),

    prisma.user.count({
      where: {
        role: "SELLER",
        OR: [
          { status: "SUSPENDED" },
          {
            store: {
              is: { status: "SUSPENDED" },
            },
          },
        ],
      },
    }),

    // Products
    prisma.product.count(),

    prisma.product.count({
      where: { status: "ACTIVE" },
    }),

    prisma.product.count({
      where: { status: "ON_HOLD" },
    }),

    // Orders
    prisma.order.count(),

    prisma.order.aggregate({
      where: {
        status: { not: "CANCELLED" },
      },
      _sum: {
        totalAmount: true,
      },
    }),

    // Recent orders
    prisma.order.findMany({
      take: 8,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalAmount: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
  ]);

  return {
    statistics: {
      totalCustomers,
      activeCustomers,
      suspendedCustomers,

      totalSellers,
      activeSellers,
      suspendedSellers,

      totalProducts,
      activeProducts,
      productsOnHold,

      totalOrders,

      totalRevenue: revenue._sum.totalAmount?.toNumber() ?? 0,
    },

    recentOrders: recentOrders.map((order) => ({
      ...order,
      totalAmount: order.totalAmount.toNumber(),
    })),
  };
}
