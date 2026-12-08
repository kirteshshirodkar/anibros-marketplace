
import "server-only";

import { ItemStatus } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";

import { getSellerEngagement } from "@/services/engagement.service";

const MONTH_COUNT = 6;
const RECENT_ORDER_LIMIT = 10;

function getStartOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function getMonthLabel(date: Date) {
  return date.toLocaleString("en-IN", {
    month: "short",
    year: "numeric",
  });
}

export async function getSellerAnalytics(storeId: string) {
  const now = new Date();

  const currentMonthStart = getStartOfMonth(now);

  const sixMonthsStart = new Date(
    now.getFullYear(),
    now.getMonth() - (MONTH_COUNT - 1),
    1,
  );

  const deliveredItems = await prisma.orderItem.findMany({
    where: {
      storeId,
      status: ItemStatus.DELIVERED,
      order: {
        is: {
          createdAt: {
            gte: sixMonthsStart,
            lte: now,
          },
        },
      },
    },
    select: {
      id: true,
      quantity: true,
      unitPrice: true,
      productId: true,
      productName: true,
      orderId: true,
      order: {
        select: {
          orderNumber: true,
          createdAt: true,
          user: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      order: {
        createdAt: "desc",
      },
    },
  });

  const totalRevenue = deliveredItems.reduce(
    (total, item) =>
      total + Number(item.unitPrice) * item.quantity,
    0,
  );

  const productsSold = deliveredItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const deliveredOrderIds = new Set(
    deliveredItems.map((item) => item.orderId),
  );

  const averageOrderValue =
    deliveredOrderIds.size > 0
      ? totalRevenue / deliveredOrderIds.size
      : 0;

  const monthlyRevenue = Array.from(
    { length: MONTH_COUNT },
    (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (MONTH_COUNT - 1 - index),
        1,
      );

      return {
        month: getMonthLabel(date),
        revenue: 0,
      };
    },
  );

  for (const item of deliveredItems) {
    const itemDate = item.order.createdAt;

    const monthIndex =
      (itemDate.getFullYear() - sixMonthsStart.getFullYear()) * 12 +
      itemDate.getMonth() -
      sixMonthsStart.getMonth();

    if (monthIndex >= 0 && monthIndex < MONTH_COUNT) {
      monthlyRevenue[monthIndex].revenue +=
        Number(item.unitPrice) * item.quantity;
    }
  }

  const productMap = new Map<
    string,
    { productId: string; productName: string; quantity: number; revenue: number }
  >();

  for (const item of deliveredItems) {
    const existing = productMap.get(item.productId);
    const revenue = Number(item.unitPrice) * item.quantity;

    if (existing) {
      existing.quantity += item.quantity;
      existing.revenue += revenue;
    } else {
      productMap.set(item.productId, {
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        revenue,
      });
    }
  }

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const recentOrderMap = new Map<
    string,
    {
      orderId: string;
      orderNumber: string;
      customerName: string;
      createdAt: Date;
      total: number;
      items: number;
    }
  >();

  for (const item of deliveredItems) {
    const existing = recentOrderMap.get(item.orderId);
    const itemRevenue = Number(item.unitPrice) * item.quantity;

    if (existing) {
      existing.total += itemRevenue;
      existing.items += item.quantity;
    } else {
      recentOrderMap.set(item.orderId, {
        orderId: item.orderId,
        orderNumber: item.order.orderNumber,
        customerName: item.order.user.name,
        createdAt: item.order.createdAt,
        total: itemRevenue,
        items: item.quantity,
      });
    }
  }

  const recentOrders = Array.from(recentOrderMap.values())
    .sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    )
    .slice(0, RECENT_ORDER_LIMIT);

  const currentMonthItems = deliveredItems.filter(
    (item) => item.order.createdAt >= currentMonthStart,
  );

  const currentMonthRevenue = currentMonthItems.reduce(
    (total, item) =>
      total + Number(item.unitPrice) * item.quantity,
    0,
  );

  const currentMonthProductsSold = currentMonthItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const currentMonthOrders = new Set(
    currentMonthItems.map((item) => item.orderId),
  );

  const engagement = await getSellerEngagement(
    storeId,
    sixMonthsStart,
    now,
  );

  return {
    overview: {
      totalRevenue,
      totalOrders: deliveredOrderIds.size,
      productsSold,
      averageOrderValue,
    },

    currentMonth: {
      revenue: currentMonthRevenue,
      orders: currentMonthOrders.size,
      productsSold: currentMonthProductsSold,
    },

    monthlyRevenue,
    topProducts,
    recentOrders,
    engagement,
  };
}
