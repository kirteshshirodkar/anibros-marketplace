
import prisma from "@/lib/prisma";
import type { ProductQuery } from "@/lib/validations/product.schema";

export async function getProducts(query: ProductQuery) {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    sort,
    page,
    limit,
  } = query;

  const where = {
    status: "ACTIVE" as const,

    store: {
      is: {
        status: "ACTIVE" as const,
      },
    },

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

    ...(category
      ? {
          category: {
            is: {
              slug: category,
            },
          },
        }
      : {}),

    ...(minPrice !== undefined || maxPrice !== undefined
      ? {
          price: {
            ...(minPrice !== undefined ? { gte: minPrice } : {}),
            ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
          },
        }
      : {}),
  };

  const orderBy =
    sort === "price_asc"
      ? { price: "asc" as const }
      : sort === "price_desc"
        ? { price: "desc" as const }
        : { createdAt: "desc" as const };

  const skip = (page - 1) * limit;

  const [products, totalProducts] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        stock: true,
        createdAt: true,

        category: {
          select: {
            name: true,
            slug: true,
          },
        },

        store: {
          select: {
            name: true,
            slug: true,
          },
        },

        images: {
          orderBy: {
            position: "asc",
          },
          take: 1,
          select: {
            url: true,
            alt: true,
          },
        },
      },
    }),

    prisma.product.count({ where }),
  ]);

  return {
    products: products.map((product) => ({
      ...product,
      price: product.price.toString(),
    })),

    pagination: {
      currentPage: page,
      pageSize: limit,
      totalProducts,
      totalPages: Math.ceil(totalProducts / limit),
      hasNextPage: page * limit < totalProducts,
      hasPreviousPage: page > 1,
    },
  };
}


export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: {
      slug,
      status: "ACTIVE",
      store: {
        is: {
          status: "ACTIVE",
        },
      },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      price: true,
      stock: true,
      createdAt: true,

      category: {
        select: {
          name: true,
          slug: true,
        },
      },

      store: {
        select: {
          name: true,
          slug: true,
        },
      },

      images: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          url: true,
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
    },
  });

  if (!product) {
    return null;
  }

  return {
    ...product,
    price: product.price.toString(),

    variants: product.variants.map((variant) => ({
      ...variant,
      price: variant.price?.toString() ?? null,
    })),
  };
}
