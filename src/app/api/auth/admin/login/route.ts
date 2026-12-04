import { NextRequest, NextResponse } from "next/server";
import { loginUser } from "@/services/auth.service";
import { loginSchema } from "@/lib/validations/auth.schema";
import { setSessionCookie } from "@/lib/auth/cookie";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid login data" },
        { status: 400 }
      );
    }

    const result = await loginUser(
      validation.data.email,
      validation.data.password,
      "ADMIN"
    );

    const response = NextResponse.json({
      success: true,
      message: "Admin login successful",
      user: result.user,
    });

    setSessionCookie(response, result.token);

    return response;
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message === "ACCOUNT_SUSPENDED"
    ) {
      return NextResponse.json(
        { success: false, message: "Admin account is suspended" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Invalid admin credentials" },
      { status: 401 }
    );
  }
}