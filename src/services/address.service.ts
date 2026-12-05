
import prisma from "@/lib/prisma";
import type { CreateAddressInput } from "@/lib/validations/address.schema";

export async function getCustomerAddresses(userId: string) {
  return prisma.address.findMany({
    where: {
      userId,
    },
    orderBy: {
      isDefault: "desc",
    },
  });
}

export async function createCustomerAddress(
  userId: string,
  input: CreateAddressInput
) {
  return prisma.$transaction(async (tx) => {
    const existingAddress = await tx.address.findFirst({
      where: {
        userId,
      },
      select: {
        id: true,
      },
    });

    // The first address automatically becomes the default.
    const isDefault =
      input.isDefault || !existingAddress;

    // Only one address should be the default.
    if (isDefault) {
      await tx.address.updateMany({
        where: {
          userId,
          isDefault: true,
        },
        data: {
          isDefault: false,
        },
      });
    }

    return tx.address.create({
      data: {
        userId,
        fullName: input.fullName,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2 || null,
        city: input.city,
        state: input.state,
        postalCode: input.postalCode,
        country: input.country,
        isDefault,
      },
    });
  });
}
