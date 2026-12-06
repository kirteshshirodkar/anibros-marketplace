
import prisma from "@/lib/prisma";

type ProductStatus = "ACTIVE" | "ON_HOLD" | "ARCHIVED";

interface GetAdminProductsInput {
  page: number;
  limit: number;
  search?: string;
  status?: ProductStatus;
  categoryId?: string;
  storeId?: string;
  sellerId?: string;
}

type ModerationStatus = "ACTIVE" | "ON_HOLD";

export async function getAdminProducts({
  page,
  limit,
  search,
  status,
  categoryId,
  storeId,
  sellerId,
}: GetAdminProductsInput) {
  const skip = (page - 1) * limit;

  const where = {
    ...(status && { status }),
    ...(categoryId && { categoryId }),
    ...(storeId && { storeId }),
    ...(sellerId && {
      store: {
        is: {
          ownerId: sellerId,
        },
      },
    }),
    ...(search && {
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
        {
          store: {
            is: {
              name: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          },
        },
      ],
    }),
  };

  const [products, totalProducts] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        stock: true,
        status: true,
        createdAt: true,
        updatedAt: true,

        category: {
          select: {
            id: true,
            name: true,
          },
        },

        store: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
                status: true,
              },
            },
          },
        },
      },
    }),

    prisma.product.count({ where }),
  ]);

  return {
    products: products.map((product) => ({
      ...product,
      price: Number(product.price),
    })),

    pagination: {
      page,
      limit,
      totalProducts,
      totalPages: Math.ceil(totalProducts / limit),
      hasNextPage: page * limit < totalProducts,
      hasPreviousPage: page > 1,
    },
  };
}

export async function updateProductModerationStatus(
  productId: string,
  status: ModerationStatus,
) {
  return prisma.$transaction(async (tx) => {
    const existingProduct = await tx.product.findUnique({
      where: {
        id: productId,
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!existingProduct) {
      return null;
    }

    if (existingProduct.status === "ARCHIVED") {
      throw new Error("PRODUCT_ARCHIVED");
    }

    const updatedProduct = await tx.product.update({
      where: {
        id: productId,
      },
      data: {
        status,
      },
      select: {
        id: true,
        name: true,
        status: true,
        updatedAt: true,

        store: {
          select: {
            id: true,
            name: true,
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return updatedProduct;
  });
}
