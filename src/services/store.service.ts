
import prisma from "@/lib/prisma";
import type { UpdateStoreInput } from "@/lib/validations/store.schema";

export async function getSellerStore(storeId: string) {
  const store = await prisma.store.findUnique({
    where: {
      id: storeId,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      logo: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!store) {
    throw new Error("STORE_NOT_FOUND");
  }

  return store;
}

export async function updateSellerStore(
  storeId: string,
  data: UpdateStoreInput
) {
  if (data.slug) {
    const existingStore = await prisma.store.findUnique({
      where: {
        slug: data.slug,
      },
      select: {
        id: true,
      },
    });

    if (existingStore && existingStore.id !== storeId) {
      throw new Error("STORE_SLUG_ALREADY_EXISTS");
    }
  }

  try {
    return await prisma.store.update({
      where: {
        id: storeId,
      },
      data: {
        ...(data.name !== undefined && {
          name: data.name,
        }),
        ...(data.slug !== undefined && {
          slug: data.slug,
        }),
        ...(data.description !== undefined && {
          description: data.description,
        }),
        ...(data.logo !== undefined && {
          logo: data.logo,
        }),
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        logo: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new Error("STORE_SLUG_ALREADY_EXISTS");
    }

    throw error;
  }
}
