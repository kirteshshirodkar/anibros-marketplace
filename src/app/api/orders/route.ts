import { NextRequest, NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/permissions";
import { createOrderSchema } from "@/lib/validations/order.schema";
import {
  getCustomerOrders,
  createCustomerOrder,
  OrderServiceError,
} from "@/services/order.service";

export const runtime = "nodejs";

function handleOrderError(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        {
          success: false,
          message: "Please log in to continue.",
        },
        { status: 401 },
      );
    }

    if (error.message === "FORBIDDEN") {
      return NextResponse.json(
        {
          success: false,
          message: "You do not have permission to perform this action.",
        },
        { status: 403 },
      );
    }
  }

  if (error instanceof OrderServiceError) {
    const statusMap: Record<string, number> = {
      ADDRESS_NOT_FOUND: 404,
      EMPTY_CART: 400,
      PRODUCT_NOT_AVAILABLE: 409,
      VARIANT_REQUIRED: 400,
      INVALID_VARIANT: 400,
      INSUFFICIENT_STOCK: 409,
      TRANSACTION_CONFLICT: 409,
    };

    return NextResponse.json(
      {
        success: false,
        code: error.code,
        message: error.message,
      },
      {
        status: statusMap[error.code] ?? 400,
      },
    );
  }

  console.error("Order API error:", error);

  return NextResponse.json(
    {
      success: false,
      message: "Unable to process your order. Please try again.",
    },
    { status: 500 },
  );
}

// POST /api/orders
export async function POST(request: NextRequest) {
  try {
    const user = await requireRole("CUSTOMER");

    const body = await request.json();
    const validation = createOrderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order details.",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const order = await createCustomerOrder(user.id, validation.data);

    return NextResponse.json(
      {
        success: true,
        message: "Your order has been placed successfully.",
        order,
      },
      { status: 201 },
    );
  } catch (error) {
    return handleOrderError(error);
  }
}

export async function GET() {
  try {
    const user = await requireRole("CUSTOMER");

    const orders = await getCustomerOrders(user.id);

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { success: false, message: "Please log in to view your orders." },
        { status: 401 }
      );
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "You are not allowed to view these orders." },
        { status: 403 }
      );
    }

    console.error("Get customer orders error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch your orders." },
      { status: 500 }
    );
  }
}
