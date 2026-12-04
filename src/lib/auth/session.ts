import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { verifyToken } from "./jwt";
import type { AuthUser } from "@/types/auth";

export const AUTH_COOKIE = "session";

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();

  const token = cookieStore.get(AUTH_COOKIE)?.value;

  if (!token) return null;

  const payload = await verifyToken(token);

  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: {
      id: payload.userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });

  if (!user || user.status !== "ACTIVE") {
    return null;
  }

  // Check that the role in the database still matches the JWT.
  if (user.role !== payload.role) {
    return null;
  }

  return user as AuthUser;
}