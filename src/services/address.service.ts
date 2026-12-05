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
  input: CreateAddressInput,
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
    const isDefault = input.isDefault || !existingAddress;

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

export class AddressServiceError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = "AddressServiceError";
    this.code = code;
  }
}

export async function updateCustomerAddress(
  userId: string,
  addressId: string,
  input: CreateAddressInput,
) {
  return prisma.$transaction(async (tx) => {
    const existingAddress = await tx.address.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!existingAddress) {
      throw new AddressServiceError("Address not found.", "ADDRESS_NOT_FOUND");
    }

    // A customer can choose another default address.
    // The current default cannot accidentally be unset.
    const shouldBeDefault =
      input.isDefault === true || existingAddress.isDefault;

    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: {
          userId,
          id: { not: addressId },
        },
        data: {
          isDefault: false,
        },
      });
    }

    return tx.address.update({
      where: {
        id: addressId,
      },
      data: {
        fullName: input.fullName,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2 || null,
        city: input.city,
        state: input.state,
        postalCode: input.postalCode,
        country: input.country,
        isDefault: shouldBeDefault,
      },
    });
  });
}

export async function deleteCustomerAddress(userId: string, addressId: string) {
  return prisma.$transaction(async (tx) => {
    const address = await tx.address.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!address) {
      throw new AddressServiceError("Address not found.", "ADDRESS_NOT_FOUND");
    }

    // Preserve addresses referenced by previous orders.
    const orderCount = await tx.order.count({
      where: {
        addressId,
      },
    });

    if (orderCount > 0) {
      throw new AddressServiceError(
        "This address is linked to an existing order and cannot be deleted.",
        "ADDRESS_IN_USE",
      );
    }

    await tx.address.delete({
      where: {
        id: addressId,
      },
    });

    // If the deleted address was the default, choose the
    // most recently created remaining address.
    if (address.isDefault) {
      const nextDefault = await tx.address.findFirst({
        where: {
          userId,
        },
        orderBy: {
          isDefault: "desc",
        },
      });

      if (nextDefault) {
        await tx.address.update({
          where: {
            id: nextDefault.id,
          },
          data: {
            isDefault: true,
          },
        });
      }
    }

    return { success: true };
  });
}
