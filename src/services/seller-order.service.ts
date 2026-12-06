import prisma from "@/lib/prisma";
import { ItemStatus } from "@/generated/prisma/client";
import type { SellerOrderQuery } from "@/lib/validations/seller-order.schema";

export class SellerOrderServiceError extends Error {
  constructor(
    message: string,
    public code: string,
  ) {
    super(message);
    this.name = "SellerOrderServiceError";
  }
}

// Convert a decimal price into integer paise.
function toPaise(value: string | number): number {
  const [rupees, fraction = ""] = String(value).split(".");
  const paise = fraction.padEnd(2, "0").slice(0, 2);

  return Number(rupees) * 100 + Number(paise);
}

// Convert integer paise back into rupees.
function formatRupees(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const remainder = paise % 100;

  return `${rupees}.${remainder.toString().padStart(2, "0")}`;
}

// Derive the seller's order status from only their own items.
function getSellerOrderStatus(statuses: ItemStatus[]) {
  if (statuses.length === 0) return "MIXED";

  const uniqueStatuses = [...new Set(statuses)];

  return uniqueStatuses.length === 1 ? uniqueStatuses[0] : "MIXED";
}

// Calculate statistics based on distinct seller orders.
export async function getSellerOrderStats(storeId: string) {
  const items = await prisma.orderItem.findMany({
    where: {
      storeId,
    },
    select: {
      orderId: true,
      status: true,
    },
  });

  const orders = new Map<string, ItemStatus[]>();

  for (const item of items) {
    const existing = orders.get(item.orderId) ?? [];
    existing.push(item.status);
    orders.set(item.orderId, existing);
  }

  const stats = {
    totalOrders: orders.size,
    pendingOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    mixedOrders: 0,
  };

  for (const statuses of orders.values()) {
    const status = getSellerOrderStatus(statuses);

    switch (status) {
      case "PENDING":
        stats.pendingOrders++;
        break;
      case "PROCESSING":
        stats.processingOrders++;
        break;
      case "SHIPPED":
        stats.shippedOrders++;
        break;
      case "DELIVERED":
        stats.deliveredOrders++;
        break;
      case "CANCELLED":
        stats.cancelledOrders++;
        break;
      default:
        stats.mixedOrders++;
    }
  }

  return stats;
}

// Fetch paginated orders belonging to a seller's store.
export async function getSellerOrders(
  storeId: string,
  query: SellerOrderQuery,
) {
  const { search, status, page, limit } = query;

  const where = {
    items: {
      some: {
        storeId,
        ...(status ? { status } : {}),
      },
    },

    ...(search
      ? {
          OR: [
            {
              orderNumber: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              user: {
                is: {
                  name: {
                    contains: search,
                    mode: "insensitive" as const,
                  },
                },
              },
            },
            {
              user: {
                is: {
                  email: {
                    contains: search,
                    mode: "insensitive" as const,
                  },
                },
              },
            },
            {
              items: {
                some: {
                  storeId,
                  productName: {
                    contains: search,
                    mode: "insensitive" as const,
                  },
                },
              },
            },
          ],
        }
      : {}),
  };

  const [orders, totalOrders, stats] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * limit,
      take: limit,

      select: {
        id: true,
        orderNumber: true,
        createdAt: true,

        user: {
          select: {
            name: true,
            email: true,
          },
        },

        items: {
          where: {
            storeId,
          },
          select: {
            id: true,
            productName: true,
            quantity: true,
            unitPrice: true,
            status: true,
          },
        },
      },
    }),

    prisma.order.count({ where }),

    getSellerOrderStats(storeId),
  ]);

  const formattedOrders = orders.map((order) => {
    const sellerSubtotalPaise = order.items.reduce(
      (total, item) =>
        total + toPaise(item.unitPrice.toString()) * item.quantity,
      0,
    );

    const itemCount = order.items.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    const orderStatus = getSellerOrderStatus(
      order.items.map((item) => item.status),
    );

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,

      customer: order.user,

      itemCount,

      sellerSubtotal: formatRupees(sellerSubtotalPaise),

      status: orderStatus,

      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toString(),
        subtotal: formatRupees(
          toPaise(item.unitPrice.toString()) * item.quantity,
        ),
        status: item.status,
      })),
    };
  });

  const totalPages = Math.ceil(totalOrders / limit);

  return {
    orders: formattedOrders,
    stats,

    pagination: {
      currentPage: page,
      pageSize: limit,
      totalOrders,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

// Fetch one order, exposing only this seller's items.

export async function getSellerOrderDetails(storeId: string, orderId: string) {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      items: {
        some: {
          storeId,
        },
      },
    },

    select: {
      id: true,
      orderNumber: true,
      createdAt: true,
      updatedAt: true,

      user: {
        select: {
          name: true,
          email: true,
        },
      },

      address: true,

      items: {
        where: {
          storeId,
        },
        select: {
          id: true,
          productName: true,
          quantity: true,
          unitPrice: true,
          status: true,
        },
      },
    },
  });

  if (!order) {
    throw new SellerOrderServiceError("Order not found.", "ORDER_NOT_FOUND");
  }

  const sellerSubtotalPaise = order.items.reduce(
    (total, item) => total + toPaise(item.unitPrice.toString()) * item.quantity,
    0,
  );

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,

    // Map Prisma user relation to the frontend customer property.
    customer: {
      name: order.user.name,
      email: order.user.email,
    },

    address: order.address,

    sellerSubtotal: formatRupees(sellerSubtotalPaise),

    items: order.items.map((item) => ({
      ...item,
      unitPrice: item.unitPrice.toString(),
      subtotal: formatRupees(
        toPaise(item.unitPrice.toString()) * item.quantity,
      ),
    })),

    itemCount: order.items.reduce((total, item) => total + item.quantity, 0),

    status: getSellerOrderStatus(order.items.map((item) => item.status)),
  };
}

// Allowed seller status transitions.
const allowedTransitions: Record<ItemStatus, ItemStatus[]> = {
  PENDING: [ItemStatus.PROCESSING, ItemStatus.CANCELLED],

  PROCESSING: [ItemStatus.SHIPPED, ItemStatus.CANCELLED],

  SHIPPED: [ItemStatus.DELIVERED],

  DELIVERED: [],

  CANCELLED: [],
};

// Update only an order item belonging to this seller.
export async function updateSellerOrderItemStatus(
  storeId: string,
  orderItemId: string,
  newStatus: ItemStatus,
) {
  const orderItem = await prisma.orderItem.findFirst({
    where: {
      id: orderItemId,
      storeId,
    },
    select: {
      id: true,
      status: true,
      productName: true,
    },
  });

  if (!orderItem) {
    throw new SellerOrderServiceError(
      "Order item not found.",
      "ORDER_ITEM_NOT_FOUND",
    );
  }

  if (orderItem.status === newStatus) {
    return {
      id: orderItem.id,
      status: orderItem.status,
      message: "Order item already has this status.",
    };
  }

  if (!allowedTransitions[orderItem.status].includes(newStatus)) {
    throw new SellerOrderServiceError(
      `Cannot change status from ${orderItem.status} to ${newStatus}.`,
      "INVALID_STATUS_TRANSITION",
    );
  }

  // Conditional update prevents overwriting a concurrent status change.
  const updated = await prisma.orderItem.updateMany({
    where: {
      id: orderItemId,
      storeId,
      status: orderItem.status,
    },
    data: {
      status: newStatus,
    },
  });

  if (updated.count !== 1) {
    throw new SellerOrderServiceError(
      "The order item was updated by another request. Please refresh.",
      "ORDER_ITEM_UPDATE_CONFLICT",
    );
  }

  return {
    id: orderItem.id,
    productName: orderItem.productName,
    previousStatus: orderItem.status,
    status: newStatus,
    message: "Order item status updated successfully.",
  };
}
