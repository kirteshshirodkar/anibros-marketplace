import { randomUUID } from "crypto";
import prisma from "@/lib/prisma";
import {
  hashPassword,
  comparePassword,
} from "@/lib/auth/password";
import { generateToken } from "@/lib/auth/jwt";
import type { UserRole } from "@/types/auth";

function createSlug(value: string) {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${base}-${randomUUID().slice(0, 8)}`;
}

// CUSTOMER REGISTRATION

export async function registerCustomer(data: {
  name: string;
  email: string;
  password: string;
}) {
  const email = data.email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const hashedPassword = await hashPassword(data.password);

  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        name: data.name.trim(),
        email,
        password: hashedPassword,
        role: "CUSTOMER",
      },
    });

    await tx.cart.create({
      data: { userId: newUser.id },
    });

    await tx.wishlist.create({
      data: { userId: newUser.id },
    });

    return newUser;
  });

  const token = await generateToken({
    userId: user.id,
    role: "CUSTOMER",
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

// SELLER REGISTRATION

export async function registerSeller(data: {
  name: string;
  email: string;
  password: string;
  storeName: string;
}) {
  const email = data.email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const freePlan = await prisma.subscriptionPlan.findUnique({
    where: { type: "FREE" },
  });

  if (!freePlan) {
    throw new Error("FREE_PLAN_NOT_FOUND");
  }

  const hashedPassword = await hashPassword(data.password);

  const result = await prisma.$transaction(async (tx) => {
    const seller = await tx.user.create({
      data: {
        name: data.name.trim(),
        email,
        password: hashedPassword,
        role: "SELLER",
      },
    });

    const store = await tx.store.create({
      data: {
        name: data.storeName.trim(),
        slug: createSlug(data.storeName),
        ownerId: seller.id,
      },
    });

    await tx.sellerSubscription.create({
      data: {
        storeId: store.id,
        planId: freePlan.id,
      },
    });

    return seller;
  });

  const token = await generateToken({
    userId: result.id,
    role: "SELLER",
  });

  return {
    token,
    user: {
      id: result.id,
      name: result.name,
      email: result.email,
      role: result.role,
    },
  };
}

// LOGIN

export async function loginUser(
  email: string,
  password: string,
  expectedRole: UserRole
) {
  const user = await prisma.user.findUnique({
    where: {
      email: email.trim().toLowerCase(),
    },
  });

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const passwordMatches = await comparePassword(
    password,
    user.password
  );

  if (!passwordMatches) {
    throw new Error("INVALID_CREDENTIALS");
  }

  if (user.role !== expectedRole) {
    throw new Error("INVALID_CREDENTIALS");
  }

  if (user.status !== "ACTIVE") {
    throw new Error("ACCOUNT_SUSPENDED");
  }

  const token = await generateToken({
    userId: user.id,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}