
import prisma from "@/lib/prisma";

type CustomerStatus = "ACTIVE" | "SUSPENDED";

interface GetCustomersInput {
  page: number;
  limit: number;
  search?: string;
  status?: CustomerStatus;
}

export async function getAdminCustomers({
  page,
  limit,
  search,
  status,
}: GetCustomersInput) {
  const skip = (page - 1) * limit;

  const where = {
    role: "CUSTOMER" as const,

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
      ],
    }),
  };

  const [customers, totalCustomers] = await Promise.all([
    prisma.user.findMany({
      where,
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

        _count: {
          select: {
            orders: true,
          },
        },
      },
    }),

    prisma.user.count({
      where,
    }),
  ]);

  return {
    customers: customers.map((customer) => ({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      status: customer.status,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
      totalOrders: customer._count.orders,
    })),

    pagination: {
      page,
      limit,
      totalCustomers,
      totalPages: Math.ceil(totalCustomers / limit),
      hasNextPage: page * limit < totalCustomers,
      hasPreviousPage: page > 1,
    },
  };
}

export async function updateCustomerStatus(
  customerId: string,
  status: CustomerStatus,
) {
  return prisma.$transaction(async (tx) => {
    // Only customers can be modified through this operation.
    const result = await tx.user.updateMany({
      where: {
        id: customerId,
        role: "CUSTOMER",
      },
      data: {
        status,
      },
    });

    if (result.count === 0) {
      return null;
    }

    return tx.user.findUnique({
      where: {
        id: customerId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        updatedAt: true,
      },
    });
  });
}
