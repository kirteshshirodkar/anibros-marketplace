import prisma from "@/lib/prisma";
import type { UpdateProfileInput } from "@/lib/validations/profile.schema";

export class ProfileServiceError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = "ProfileServiceError";
    this.code = code;
  }
}

export async function updateCustomerProfile(
  userId: string,
  input: UpdateProfileInput
) {
  try {
    const user = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        name: input.name,
        email: input.email,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return user;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new ProfileServiceError(
        "This email address is already registered.",
        "EMAIL_ALREADY_EXISTS"
      );
    }

    throw error;
  }
}