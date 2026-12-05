
import { NextRequest, NextResponse } from "next/server";

import { requireAuth } from "@/lib/auth/permissions";
import { updateCartItemSchema } from "@/lib/validations/cart.schema";
import {
  CartServiceError,
  getCart,
  removeCartItem,
  updateCartItem,
} from "@/services/cart.service";

interface RouteParams {
  params: Promise<{
    itemId: string;
  }>;
}

function handleError(error: unknown) {
  if (
    error instanceof Error &&
    error.message === "UNAUTHORIZED"
  ) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  if (
    error instanceof Error &&
    error.message === "FORBIDDEN"
  ) {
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
      CART_ITEM_NOT_FOUND: {
        message: "Cart item not found",
        status: 404,
      },
      PRODUCT_NOT_AVAILABLE: {
        message: "This product is no longer available",
        status: 409,
      },
      VARIANT_REQUIRED: {
        message: "This cart item requires a valid variant",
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

  console.error("Cart item API error:", error);

  return NextResponse.json(
    { success: false, message: "Unable to process cart request" },
    { status: 500 }
  );
}

// PATCH: Update cart item quantity
export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const user = await requireAuth();

    if (user.role !== "CUSTOMER") {
      return NextResponse.json(
        { success: false, message: "Access denied" },
        { status: 403 }
      );
    }

    const { itemId } = await params;

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const validation = updateCartItemSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid quantity",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    await updateCartItem(
      user.id,
      itemId,
      validation.data.quantity
    );

    const cart = await getCart(user.id);

    return NextResponse.json({
      success: true,
      message: "Cart quantity updated successfully",
      cart,
    });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE: Remove item from cart
export async function DELETE(
  _request: NextRequest,
  { params }: RouteParams
) {
  try {
    const user = await requireAuth();

    if (user.role !== "CUSTOMER") {
      return NextResponse.json(
        { success: false, message: "Access denied" },
        { status: 403 }
      );
    }

    const { itemId } = await params;

    await removeCartItem(user.id, itemId);

    const cart = await getCart(user.id);

    return NextResponse.json({
      success: true,
      message: "Item removed from cart successfully",
      cart,
    });
  } catch (error) {
    return handleError(error);
  }
}
