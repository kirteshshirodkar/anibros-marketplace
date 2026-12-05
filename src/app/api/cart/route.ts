
import { NextRequest, NextResponse } from "next/server";

import { requireAuth } from "@/lib/auth/permissions";
import { addToCartSchema } from "@/lib/validations/cart.schema";
import {
  addToCart,
  CartServiceError,
  getCart,
} from "@/services/cart.service";

export const runtime = "nodejs";

function handleError(error: unknown) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  if (error instanceof Error && error.message === "FORBIDDEN") {
    return NextResponse.json(
      { success: false, message: "Access denied" },
      { status: 403 }
    );
  }

  if (error instanceof CartServiceError) {
    const responses: Record<
      string,
      { message: string; status: number }
    > = {
      PRODUCT_NOT_FOUND: {
        message: "Product not found or unavailable",
        status: 404,
      },
      VARIANT_REQUIRED: {
        message: "Please select a product variant",
        status: 400,
      },
      INVALID_VARIANT: {
        message: "Invalid product variant",
        status: 400,
      },
      OUT_OF_STOCK: {
        message: "This product is out of stock",
        status: 409,
      },
      INSUFFICIENT_STOCK: {
        message: "Requested quantity exceeds available stock",
        status: 409,
      },
    };

    const response = responses[error.message];

    if (response) {
      return NextResponse.json(
        { success: false, message: response.message },
        { status: response.status }
      );
    }
  }

  console.error("Cart API error:", error);

  return NextResponse.json(
    { success: false, message: "Unable to process cart request" },
    { status: 500 }
  );
}

export async function GET() {
  try {
    const user = await requireAuth();

    if (user.role !== "CUSTOMER") {
      return NextResponse.json(
        { success: false, message: "Access denied" },
        { status: 403 }
      );
    }

    const cart = await getCart(user.id);

    return NextResponse.json({
      success: true,
      cart,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();

    if (user.role !== "CUSTOMER") {
      return NextResponse.json(
        { success: false, message: "Access denied" },
        { status: 403 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const validation = addToCartSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid cart data",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    await addToCart(user.id, validation.data);

    const cart = await getCart(user.id);

    return NextResponse.json({
      success: true,
      message: "Product added to cart successfully",
      cart,
    });
  } catch (error) {
    return handleError(error);
  }
}
