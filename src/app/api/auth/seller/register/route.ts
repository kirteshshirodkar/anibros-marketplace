import { NextRequest, NextResponse } from "next/server";
import { registerSeller } from "@/services/auth.service";
import { registerSellerSchema } from "@/lib/validations/auth.schema";
import { setSessionCookie } from "@/lib/auth/cookie";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = registerSellerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid registration data",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const result = await registerSeller(validation.data);

    const response = NextResponse.json(
      {
        success: true,
        message: "Seller registered successfully",
        user: result.user,
      },
      { status: 201 }
    );

    setSessionCookie(response, result.token);

    return response;
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message === "EMAIL_ALREADY_EXISTS"
    ) {
      return NextResponse.json(
        { success: false, message: "Email already registered" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Seller registration failed" },
      { status: 500 }
    );
  }
}