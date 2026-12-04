import { NextRequest, NextResponse } from "next/server";
import { registerCustomer } from "@/services/auth.service";
import { registerCustomerSchema } from "@/lib/validations/auth.schema";
import { setSessionCookie } from "@/lib/auth/cookie";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = registerCustomerSchema.safeParse(body);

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

    const result = await registerCustomer(validation.data);

    const response = NextResponse.json(
      {
        success: true,
        message: "Customer registered successfully",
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
      { success: false, message: "Registration failed" },
      { status: 500 }
    );
  }
}