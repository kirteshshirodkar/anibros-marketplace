import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || new TextEncoder().encode(JWT_SECRET).length < 32) {
  throw new Error("JWT_SECRET must contain at least 32 bytes");
}

const secret = new TextEncoder().encode(JWT_SECRET);

export interface TokenPayload {
  userId: string;
  role: "CUSTOMER" | "SELLER" | "ADMIN";
}

export async function generateToken(payload: TokenPayload) {
  return new SignJWT({
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      !["CUSTOMER", "SELLER", "ADMIN"].includes(
        payload.role as string
      )
    ) {
      return null;
    }

    return {
      userId: payload.sub,
      role: payload.role as TokenPayload["role"],
    };
  } catch {
    return null;
  }
}