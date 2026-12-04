import { NextRequest, NextResponse } from "next/server";
import { loginUser } from "@/services/auth.service";
import { customerSellerLoginSchema } from "@/lib/validations/auth.schema";
import { setSessionCookie } from "@/lib/auth/cookie";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation =
      customerSellerLoginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid login data" },
        { status: 400 }
      );
    }

    const { email, password, role } = validation.data;

    const result = await loginUser(email, password, role);

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      user: result.user,
    });

    setSessionCookie(response, result.token);

    return response;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "ACCOUNT_SUSPENDED") {
      return NextResponse.json(
        { success: false, message: "Your account is suspended" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Invalid email or password" },
      { status: 401 }
    );
  }
}