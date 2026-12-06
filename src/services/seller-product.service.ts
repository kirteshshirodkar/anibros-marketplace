import { randomUUID } from "crypto";
import cloudinaryClient from "@/lib/cloudinary";
import prisma from "@/lib/prisma";
import type {
  SellerProductQuery,
  CreateSellerProductInput,
  UpdateSellerProductInput,
} from "@/lib/validations/seller-product.schema";

function createProductSlug(name: string) {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${base}-${randomUUID().slice(0, 8)}`;
}

async function ensureCategoryExists(categoryId: string) {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  if (!category) {
    throw new Error("CATEGORY_NOT_FOUND");
  }
}

const productSelect = {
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
      slug: true,
    },
  },
  images: {
    orderBy: { position: "asc" as const },
    select: {
      id: true,
      url: true,
      publicId: true,
      alt: true,
      position: true,
    },
  },
  variants: {
    select: {
      id: true,
      name: true,
      value: true,
      price: true,
      stock: true,
    },
  },
};

function serializeProduct<
  T extends {
    price: { toString(): string };
    variants: { price: { toString(): string } | null }[];
  },
>(product: T) {
  return {
    ...product,
    price: product.price.toString(),
    variants: product.variants.map((variant) => ({
      ...variant,
      price: variant.price?.toString() ?? null,
    })),
  };
}

function validateImageOwnership(
  storeId: string,
  images: { publicId?: string | null }[],
) {
  const expectedFolder = `anibros/stores/${storeId}/products/`;

  for (const image of images) {
    if (image.publicId && !image.publicId.startsWith(expectedFolder)) {
      throw new Error("INVALID_IMAGE_PUBLIC_ID");
    }
  }
}

export async function getSellerProducts(
  storeId: string,
  query: SellerProductQuery,
) {
  const { search, categoryId, status, sort, page, limit } = query;

  const where = {
    storeId,
    ...(status ? { status } : {}),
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

  const orderBy =
    sort === "oldest"
      ? { createdAt: "asc" as const }
      : sort === "name_asc"
        ? { name: "asc" as const }
        : sort === "price_asc"
          ? { price: "asc" as const }
          : sort === "price_desc"
            ? { price: "desc" as const }
            : { createdAt: "desc" as const };

  const skip = (page - 1) * limit;

  const [products, totalProducts, storeProductCount, statusCounts] =
    await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: productSelect,
      }),

      // Count matching filtered products
      prisma.product.count({ where }),

      // Count all products in this store
      prisma.product.count({
        where: { storeId },
      }),

      prisma.product.groupBy({
        by: ["status"],
        where: { storeId },
        _count: {
          _all: true,
        },
      }),
    ]);

  const stats = {
    total: storeProductCount,
    active:
      statusCounts.find((item) => item.status === "ACTIVE")?._count._all ?? 0,
    onHold:
      statusCounts.find((item) => item.status === "ON_HOLD")?._count._all ?? 0,
    archived:
      statusCounts.find((item) => item.status === "ARCHIVED")?._count._all ?? 0,
  };

  return {
    products: products.map(serializeProduct),
    pagination: {
      currentPage: page,
      pageSize: limit,
      totalProducts,
      totalPages: Math.ceil(totalProducts / limit),
      hasNextPage: page * limit < totalProducts,
      hasPreviousPage: page > 1,
    },
    stats,
  };
}

export async function getSellerProduct(storeId: string, productId: string) {
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      storeId,
    },
    select: productSelect,
  });

  if (!product) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  return serializeProduct(product);
}



export async function createSellerProduct(
  storeId: string,
  data: CreateSellerProductInput,
) {
  await ensureCategoryExists(data.categoryId);
  validateImageOwnership(storeId, data.images);

  try {
    return await prisma.$transaction(
      async (tx) => {
        const store = await tx.store.findUnique({
          where: { id: storeId },
          select: {
            status: true,
            subscription: {
              select: {
                plan: {
                  select: {
                    productLimit: true,
                  },
                },
              },
            },
          },
        });

        if (!store) {
          throw new Error("STORE_NOT_FOUND");
        }

        if (store.status !== "ACTIVE") {
          throw new Error("STORE_NOT_ACTIVE");
        }

        const productLimit = store.subscription?.plan.productLimit;

        if (productLimit == null) {
          throw new Error("SUBSCRIPTION_NOT_FOUND");
        }

        // Count only non-archived products.
        const productCount = await tx.product.count({
          where: {
            storeId,
            status: {
              in: ["ACTIVE", "ON_HOLD"],
            },
          },
        });

        if (productCount >= productLimit) {
          throw new Error("PRODUCT_LIMIT_REACHED");
        }

        const product = await tx.product.create({
          data: {
            name: data.name,
            slug: createProductSlug(data.name),
            description: data.description,
            price: String(data.price),
            stock: data.stock,
            status: data.status,
            categoryId: data.categoryId,
            storeId,

            images: {
              create: data.images.map((image, index) => ({
                url: image.url,
                publicId: image.publicId ?? null,
                alt: image.alt ?? null,
                position: index,
              })),
            },

            variants: {
              create: data.variants.map((variant) => ({
                name: variant.name,
                value: variant.value,
                price:
                  variant.price === undefined ||
                  variant.price === null
                    ? null
                    : String(variant.price),
                stock: variant.stock,
              })),
            },
          },
          select: productSelect,
        });

        return serializeProduct(product);
      },
      {
        isolationLevel: "Serializable",
      },
    );
  } catch (error) {
    // Handle concurrent transaction conflicts.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2034"
    ) {
      const store = await prisma.store.findUnique({
        where: { id: storeId },
        select: {
          subscription: {
            select: {
              plan: {
                select: {
                  productLimit: true,
                },
              },
            },
          },
        },
      });

      const productLimit = store?.subscription?.plan.productLimit;

      if (productLimit == null) {
        throw new Error("SUBSCRIPTION_NOT_FOUND");
      }

      // Recheck using the same product-counting rule.
      const productCount = await prisma.product.count({
        where: {
          storeId,
          status: {
            in: ["ACTIVE", "ON_HOLD"],
          },
        },
      });

      if (productCount >= productLimit) {
        throw new Error("PRODUCT_LIMIT_REACHED");
      }

      throw new Error("PRODUCT_CREATION_CONFLICT");
    }

    throw error;
  }
}


export async function updateSellerProduct(
  storeId: string,
  productId: string,
  data: UpdateSellerProductInput,
) {
  const existingProduct = await prisma.product.findFirst({
    where: {
      id: productId,
      storeId,
    },
    select: {
      id: true,
      images: {
        select: {
          publicId: true,
        },
      },
    },
  });

  if (!existingProduct) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  if (data.images !== undefined) {
    validateImageOwnership(storeId, data.images);
  }

  if (data.categoryId) {
    await ensureCategoryExists(data.categoryId);
  }

  const product = await prisma.product.update({
    where: { id: productId },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.description !== undefined
        ? { description: data.description }
        : {}),
      ...(data.price !== undefined ? { price: String(data.price) } : {}),
      ...(data.stock !== undefined ? { stock: data.stock } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(data.images !== undefined
        ? {
            images: {
              deleteMany: {},
              create: data.images.map((image, index) => ({
                url: image.url,
                publicId: image.publicId ?? null,
                alt: image.alt ?? null,
                position: index,
              })),
            },
          }
        : {}),
      ...(data.variants !== undefined
        ? {
            variants: {
              deleteMany: {},
              create: data.variants.map((variant) => ({
                name: variant.name,
                value: variant.value,
                price:
                  variant.price === undefined || variant.price === null
                    ? null
                    : String(variant.price),
                stock: variant.stock,
              })),
            },
          }
        : {}),
    },
    select: productSelect,
  });

  if (data.images !== undefined) {
    const retainedPublicIds = new Set(
      data.images
        .map((image) => image.publicId)
        .filter((id): id is string => Boolean(id)),
    );

    const removedPublicIds = existingProduct.images
      .map((image) => image.publicId)
      .filter((id): id is string => id !== null && !retainedPublicIds.has(id));

    const deletionResults = await Promise.allSettled(
      removedPublicIds.map((publicId) =>
        cloudinaryClient.uploader.destroy(publicId, {
          resource_type: "image",
        }),
      ),
    );

    deletionResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error(
          "Failed to delete an unused Cloudinary image:",
          result.reason,
        );
      }
    });
  }

  return serializeProduct(product);
}

export async function archiveSellerProduct(storeId: string, productId: string) {
  const existingProduct = await prisma.product.findFirst({
    where: {
      id: productId,
      storeId,
    },
    select: { id: true, status: true },
  });

  if (!existingProduct) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  if (existingProduct.status === "ARCHIVED") {
    throw new Error("PRODUCT_ALREADY_ARCHIVED");
  }

  await prisma.product.update({
    where: { id: productId },
    data: { status: "ARCHIVED" },
  });

  return { id: productId };
}
