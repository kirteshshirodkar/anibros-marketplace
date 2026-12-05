import { randomUUID } from "crypto";
import prisma from "@/lib/prisma";
import type { CreateOrderInput } from "@/lib/validations/order.schema";

export class OrderServiceError extends Error {
  constructor(
    message: string,
    public code: string,
  ) {
    super(message);
    this.name = "OrderServiceError";
  }
}

// Convert a database decimal price into integer paise.
// Convert a database decimal price into integer paise.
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

export async function createCustomerOrder(
  userId: string,
  input: CreateOrderInput,
) {
  try {
    return await prisma.$transaction(
      async (tx) => {
        // 1. Verify that the address belongs to this customer.
        const address = await tx.address.findFirst({
          where: {
            id: input.addressId,
            userId,
          },
          select: {
            id: true,
          },
        });

        if (!address) {
          throw new OrderServiceError(
            "The selected delivery address was not found.",
            "ADDRESS_NOT_FOUND",
          );
        }

        // 2. Get the customer's current cart from the database.
        const cart = await tx.cart.findUnique({
          where: {
            userId,
          },
          include: {
            items: {
              include: {
                product: {
                  include: {
                    store: true,
                    variants: true,
                  },
                },
                variant: true,
              },
            },
          },
        });

        if (!cart || cart.items.length === 0) {
          throw new OrderServiceError("Your cart is empty.", "EMPTY_CART");
        }

        let totalPaise = 0;

        const orderItems = [];

        // 3. Validate products, calculate prices and reserve stock.
        for (const cartItem of cart.items) {
          const product = cartItem.product;
          const variant = cartItem.variant;

          if (
            product.status !== "ACTIVE" ||
            product.store.status !== "ACTIVE"
          ) {
            throw new OrderServiceError(
              `${product.name} is no longer available.`,
              "PRODUCT_NOT_AVAILABLE",
            );
          }

          if (product.variants.length > 0 && !variant) {
            throw new OrderServiceError(
              `Please select a variant for ${product.name}.`,
              "VARIANT_REQUIRED",
            );
          }

          if (
            variant &&
            (variant.productId !== product.id ||
              !product.variants.some((item) => item.id === variant.id))
          ) {
            throw new OrderServiceError(
              "An invalid product variant was selected.",
              "INVALID_VARIANT",
            );
          }

          const currentPrice = variant?.price ?? product.price;

          const unitPricePaise = toPaise(currentPrice.toString());

          const lineTotalPaise = unitPricePaise * cartItem.quantity;
          totalPaise += lineTotalPaise;

          // 4. Reduce the correct stock using a conditional update.
          // This prevents two concurrent orders from overselling stock.
          if (variant) {
            const stockUpdate = await tx.productVariant.updateMany({
              where: {
                id: variant.id,
                productId: product.id,
                stock: {
                  gte: cartItem.quantity,
                },
              },
              data: {
                stock: {
                  decrement: cartItem.quantity,
                },
              },
            });

            if (stockUpdate.count !== 1) {
              throw new OrderServiceError(
                `Insufficient stock for ${product.name} (${variant.name}: ${variant.value}).`,
                "INSUFFICIENT_STOCK",
              );
            }
          } else {
            const stockUpdate = await tx.product.updateMany({
              where: {
                id: product.id,
                status: "ACTIVE",
                stock: {
                  gte: cartItem.quantity,
                },
              },
              data: {
                stock: {
                  decrement: cartItem.quantity,
                },
              },
            });

            if (stockUpdate.count !== 1) {
              throw new OrderServiceError(
                `Insufficient stock for ${product.name}.`,
                "INSUFFICIENT_STOCK",
              );
            }
          }

          const productName = variant
            ? `${product.name} (${variant.name}: ${variant.value})`
            : product.name;

          orderItems.push({
            productId: product.id,
            storeId: product.storeId,
            productName,
            quantity: cartItem.quantity,
            unitPrice: formatRupees(unitPricePaise),
          });
        }

        // 5. Create the order and its items.
        const order = await tx.order.create({
          data: {
            orderNumber: `AB-${Date.now()}-${randomUUID()
              .slice(0, 6)
              .toUpperCase()}`,
            totalAmount: formatRupees(totalPaise),
            userId,
            addressId: address.id,
            items: {
              create: orderItems,
            },
          },
          select: {
            id: true,
            orderNumber: true,
            totalAmount: true,
            status: true,
            createdAt: true,
          },
        });

        // 6. Clear the cart only after the order is created.
        await tx.cartItem.deleteMany({
          where: {
            cartId: cart.id,
          },
        });

        return {
          id: order.id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount.toString(),
          status: order.status,
          createdAt: order.createdAt,
        };
      },
      {
        isolationLevel: "Serializable",
      },
    );
  } catch (error) {
    if (error instanceof OrderServiceError) {
      throw error;
    }

    // Prisma transaction conflicts can occur during concurrent checkouts.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2034"
    ) {
      throw new OrderServiceError(
        "Your cart or stock changed during checkout. Please refresh and try again.",
        "TRANSACTION_CONFLICT",
      );
    }

    throw error;
  }
}

// Fetch an order belonging to a particular customer.
export async function getCustomerOrder(userId: string, orderId: string) {
  return prisma.order.findFirst({
    where: {
      id: orderId,
      userId,
    },
    include: {
      address: true,
      items: {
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
}

export async function getCustomerOrders(userId: string) {
  const orders = await prisma.order.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      totalAmount: true,
      createdAt: true,

      address: {
        select: {
          city: true,
          state: true,
        },
      },

      items: {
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

  return orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    totalAmount: order.totalAmount.toString(),
    createdAt: order.createdAt,
    address: order.address,
    itemCount: order.items.reduce(
      (total, item) => total + item.quantity,
      0
    ),
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toString(),
      status: item.status,
    })),
  }));
}