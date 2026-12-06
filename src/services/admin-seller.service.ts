
import prisma from "@/lib/prisma";

type AccountStatus = "ACTIVE" | "SUSPENDED";
type PlanType = "FREE" | "PRO";

interface GetSellersInput {
  page: number;
  limit: number;
  search?: string;
  status?: AccountStatus;
  storeStatus?: AccountStatus;
  plan?: PlanType;
}

export async function getAdminSellers({
  page,
  limit,
  search,
  status,
  storeStatus,
  plan,
}: GetSellersInput) {
  const skip = (page - 1) * limit;

  const where = {
    role: "SELLER" as const,

    ...(status && {
      status,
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
          email: {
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

    ...(storeStatus && {
      store: {
        is: {
          status: storeStatus,
        },
      },
    }),

    ...(plan && {
      store: {
        is: {
          subscription: {
            is: {
              plan: {
                is: {
                  type: plan,
                },
              },
            },
          },
        },
      },
    }),
  };

  // Build the store relation filters together so they don't overwrite
  // one another when multiple filters are selected.
  const storeFilters = {
    ...(storeStatus && { status: storeStatus }),
    ...(plan && {
      subscription: {
        is: {
          plan: {
            is: {
              type: plan,
            },
          },
        },
      },
    }),
  };

  const finalWhere = {
    role: "SELLER" as const,
    ...(status && { status }),
    ...(search && {
      OR: [
        {
          name: {
            contains: search,
            mode: "insensitive" as const,
          },
        },
        {
          email: {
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
    ...((storeStatus || plan) && {
      store: {
        is: storeFilters,
      },
    }),
  };

  const [sellers, totalSellers] = await Promise.all([
    prisma.user.findMany({
      where: finalWhere,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        createdAt: true,
        updatedAt: true,

        store: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
            createdAt: true,

            _count: {
              select: {
                products: true,
              },
            },

            subscription: {
              select: {
                plan: {
                  select: {
                    type: true,
                  },
                },
              },
            },
          },
        },
      },
    }),

    prisma.user.count({
      where: finalWhere,
    }),
  ]);

  return {
    sellers: sellers.map((seller) => ({
      id: seller.id,
      name: seller.name,
      email: seller.email,
      status: seller.status,
      createdAt: seller.createdAt,
      updatedAt: seller.updatedAt,

      store: seller.store
        ? {
            id: seller.store.id,
            name: seller.store.name,
            slug: seller.store.slug,
            status: seller.store.status,
            createdAt: seller.store.createdAt,
            totalProducts: seller.store._count.products,
            plan: seller.store.subscription?.plan.type ?? null,
          }
        : null,
    })),

    pagination: {
      page,
      limit,
      totalSellers,
      totalPages: Math.ceil(totalSellers / limit),
      hasNextPage: page * limit < totalSellers,
      hasPreviousPage: page > 1,
    },
  };
}

export async function updateSellerStatus(
  sellerId: string,
  status: AccountStatus,
) {
  return prisma.$transaction(async (tx) => {
    // Only users with the SELLER role can be modified.
    const result = await tx.user.updateMany({
      where: {
        id: sellerId,
        role: "SELLER",
      },
      data: {
        status,
      },
    });

    if (result.count === 0) {
      return null;
    }

    // Update the associated store in the same transaction.
    await tx.store.updateMany({
      where: {
        ownerId: sellerId,
      },
      data: {
        status,
      },
    });

    return tx.user.findUnique({
      where: {
        id: sellerId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        updatedAt: true,

        store: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
    });
  });
}
