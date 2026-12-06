
import prisma from "@/lib/prisma";
import {
  LOW_STOCK_THRESHOLD,
  type SellerInventoryQuery,
  type UpdateInventoryInput,
} from "@/lib/validations/seller-inventory.schema";

type InventoryStockStatus =
  | "IN_STOCK"
  | "LOW_STOCK"
  | "OUT_OF_STOCK";

function getStockStatus(stock: number): InventoryStockStatus {
  if (stock === 0) return "OUT_OF_STOCK";

  if (stock <= LOW_STOCK_THRESHOLD) {
    return "LOW_STOCK";
  }

  return "IN_STOCK";
}

function getAvailableStock(
  product: {
    stock: number;
    variants: { stock: number }[];
  },
) {
  // Variant stock is the source of truth when variants exist.
  if (product.variants.length > 0) {
    return product.variants.reduce(
      (total, variant) => total + variant.stock,
      0,
    );
  }

  return product.stock;
}

export async function getSellerInventory(
  storeId: string,
  query: SellerInventoryQuery,
) {
  const { search, categoryId, stockStatus, page, limit } = query;

  const where = {
    storeId,
    ...(categoryId ? { categoryId } : {}),
    ...(search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              description: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const [products, allProducts] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: {
        updatedAt: "desc",
      },
      select: {
        id: true,
        name: true,
        slug: true,
        stock: true,
        status: true,
        updatedAt: true,

        category: {
          select: {
            id: true,
            name: true,
          },
        },

        images: {
          orderBy: {
            position: "asc",
          },
          take: 1,
          select: {
            id: true,
            url: true,
            alt: true,
          },
        },

        variants: {
          orderBy: {
            name: "asc",
          },
          select: {
            id: true,
            name: true,
            value: true,
            stock: true,
          },
        },
      },
    }),

    prisma.product.findMany({
      where: { storeId },
      select: {
        stock: true,
        variants: {
          select: {
            stock: true,
          },
        },
      },
    }),
  ]);

  // Calculate inventory statistics across the entire store.
  const stats = {
    totalProducts: allProducts.length,
    inStock: 0,
    lowStock: 0,
    outOfStock: 0,
    totalUnits: 0,
  };

  for (const product of allProducts) {
    const availableStock = getAvailableStock(product);
    const status = getStockStatus(availableStock);

    stats.totalUnits += availableStock;

    if (status === "IN_STOCK") stats.inStock++;
    if (status === "LOW_STOCK") stats.lowStock++;
    if (status === "OUT_OF_STOCK") stats.outOfStock++;
  }

  // Calculate stock information for the filtered product list.
  const inventory = products.map((product) => {
    const availableStock = getAvailableStock(product);

    return {
      ...product,
      availableStock,
      stockStatus: getStockStatus(availableStock),
      hasVariants: product.variants.length > 0,
    };
  });

  // Stock status is calculated from actual stock quantities,
  // so apply this filter after fetching the matching products.
  const filteredInventory = stockStatus
    ? inventory.filter(
        (product) => product.stockStatus === stockStatus,
      )
    : inventory;

  const totalProducts = filteredInventory.length;
  const totalPages = Math.ceil(totalProducts / limit);
  const skip = (page - 1) * limit;

  return {
    inventory: filteredInventory.slice(skip, skip + limit),

    stats,

    pagination: {
      currentPage: page,
      pageSize: limit,
      totalProducts,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },

    lowStockThreshold: LOW_STOCK_THRESHOLD,
  };
}

export async function updateSellerInventory(
  storeId: string,
  productId: string,
  data: UpdateInventoryInput,
) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findFirst({
      where: {
        id: productId,
        storeId,
      },
      select: {
        id: true,
        variants: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!product) {
      throw new Error("PRODUCT_NOT_FOUND");
    }

    if (data.type === "PRODUCT") {
      if (product.variants.length > 0) {
        throw new Error("PRODUCT_HAS_VARIANTS");
      }

      const result = await tx.product.updateMany({
        where: {
          id: productId,
          storeId,
        },
        data: {
          stock: data.stock,
        },
      });

      if (result.count !== 1) {
        throw new Error("PRODUCT_NOT_FOUND");
      }

      return {
        productId,
        type: "PRODUCT" as const,
        stock: data.stock,
      };
    }

    if (product.variants.length === 0) {
      throw new Error("PRODUCT_HAS_NO_VARIANTS");
    }

    const variantExists = product.variants.some(
      (variant) => variant.id === data.variantId,
    );

    if (!variantExists) {
      throw new Error("VARIANT_NOT_FOUND");
    }

    const result = await tx.productVariant.updateMany({
      where: {
        id: data.variantId,
        productId,
      },
      data: {
        stock: data.stock,
      },
    });

    if (result.count !== 1) {
      throw new Error("VARIANT_NOT_FOUND");
    }

    return {
      productId,
      variantId: data.variantId,
      type: "VARIANT" as const,
      stock: data.stock,
    };
  });
}
