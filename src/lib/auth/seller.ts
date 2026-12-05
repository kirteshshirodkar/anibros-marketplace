
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth/permissions";

export async function requireSeller() {
  const seller = await requireRole("SELLER");

  const store = await prisma.store.findUnique({
    where: {
      ownerId: seller.id,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      logo: true,
      status: true,
      ownerId: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!store) {
    throw new Error("STORE_NOT_FOUND");
  }

  return {
    seller,
    store,
  };
}
