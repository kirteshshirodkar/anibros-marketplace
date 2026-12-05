
import prisma from "@/lib/prisma";
import type { AddToCartInput } from "@/lib/validations/cart.schema";

export class CartServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CartServiceError";
  }
}

export async function getCart(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              store: {
                select: {
                  name: true,
                  status: true,
                },
              },
              images: {
                orderBy: { position: "asc" },
                take: 1,
                select: {
                  url: true,
                  alt: true,
                },
              },
            },
          },
          variant: true,
        },
      },
    },
  });

  if (!cart) {
    return {
      items: [],
      itemCount: 0,
      subtotal: "0.00",
    };
  }

  const items = cart.items.map((item) => {
    const unitPrice =
      item.variant?.price ?? item.product.price;

    const lineTotal = Number(unitPrice) * item.quantity;

    const isAvailable =
      item.product.status === "ACTIVE" &&
      item.product.store.status === "ACTIVE" &&
      (item.variant
        ? item.variant.stock >= item.quantity
        : item.product.stock >= item.quantity);

    return {
      id: item.id,
      quantity: item.quantity,
      unitPrice: unitPrice.toString(),
      lineTotal: lineTotal.toFixed(2),
      isAvailable,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        price: item.product.price.toString(),
        stock: item.product.stock,
        status: item.product.status,
        store: item.product.store.name,
        image: item.product.images[0] ?? null,
      },
      variant: item.variant
        ? {
            id: item.variant.id,
            name: item.variant.name,
            value: item.variant.value,
            price: item.variant.price?.toString() ?? null,
            stock: item.variant.stock,
          }
        : null,
    };
  });

  const subtotal = items.reduce(
    (total, item) => total + Number(item.lineTotal),
    0
  );

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return {
    items,
    itemCount,
    subtotal: subtotal.toFixed(2),
  };
}

export async function addToCart(
  userId: string,
  input: AddToCartInput
) {
  const { productId, variantId, quantity } = input;

  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      status: "ACTIVE",
      store: {
        status: "ACTIVE",
      },
    },
    include: {
      store: {
        select: { status: true },
      },
      variants: {
        select: {
          id: true,
          price: true,
          stock: true,
        },
      },
    },
  });

  if (!product) {
    throw new CartServiceError("PRODUCT_NOT_FOUND");
  }

  let selectedVariant = null;

  if (product.variants.length > 0 && !variantId) {
    throw new CartServiceError("VARIANT_REQUIRED");
  }

  if (variantId) {
    selectedVariant =
      product.variants.find(
        (variant) => variant.id === variantId
      ) ?? null;

    if (!selectedVariant) {
      throw new CartServiceError("INVALID_VARIANT");
    }
  }

  const availableStock = selectedVariant
    ? selectedVariant.stock
    : product.stock;

  if (availableStock <= 0) {
    throw new CartServiceError("OUT_OF_STOCK");
  }

  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  return prisma.$transaction(async (tx) => {
    // Find the exact cart entry. Using findFirst also handles
    // products without a variant (variantId = null).
    const existingItem = await tx.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        variantId: variantId ?? null,
      },
    });

    const newQuantity =
      (existingItem?.quantity ?? 0) + quantity;

    if (newQuantity > availableStock) {
      throw new CartServiceError("INSUFFICIENT_STOCK");
    }

    if (existingItem) {
      await tx.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      await tx.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId: variantId ?? null,
          quantity,
        },
      });
    }

    return { success: true };
  });
}


export async function updateCartItem(
  userId: string,
  itemId: string,
  quantity: number
) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId,
        },
      },
      include: {
        product: {
          include: {
            store: {
              select: {
                status: true,
              },
            },
            variants: {
              select: {
                id: true,
              },
            },
          },
        },
        variant: true,
      },
    });

    if (!item) {
      throw new CartServiceError("CART_ITEM_NOT_FOUND");
    }

    if (
      item.product.status !== "ACTIVE" ||
      item.product.store.status !== "ACTIVE"
    ) {
      throw new CartServiceError("PRODUCT_NOT_AVAILABLE");
    }

    if (item.product.variants.length > 0 && !item.variant) {
      throw new CartServiceError("VARIANT_REQUIRED");
    }

    const availableStock = item.variant
      ? item.variant.stock
      : item.product.stock;

    if (quantity > availableStock) {
      throw new CartServiceError("INSUFFICIENT_STOCK");
    }

    await tx.cartItem.update({
      where: {
        id: item.id,
      },
      data: {
        quantity,
      },
    });

    return { success: true };
  });
}

export async function removeCartItem(
  userId: string,
  itemId: string
) {
  const item = await prisma.cartItem.findFirst({
    where: {
      id: itemId,
      cart: {
        userId,
      },
    },
    select: {
      id: true,
    },
  });

  if (!item) {
    throw new CartServiceError("CART_ITEM_NOT_FOUND");
  }

  await prisma.cartItem.delete({
    where: {
      id: item.id,
    },
  });

  return { success: true };
}
