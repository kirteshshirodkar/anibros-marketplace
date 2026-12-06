
import { NextResponse } from "next/server";

import { ItemStatus } from "@/generated/prisma/client";
import { requireSeller } from "@/lib/auth/seller";
import { updateSellerOrderStatusSchema } from "@/lib/validations/seller-order.schema";
import {
  SellerOrderServiceError,
  updateSellerOrderItemStatus,
} from "@/services/seller-order.service";

type RouteContext = {
  params: Promise<{
    orderItemId: string;
  }>;
};

export async function PATCH(
  request: Request,
  context: RouteContext,
) {
  try {
    const { store } = await requireSeller();
    const { orderItemId } = await context.params;

    if (!orderItemId?.trim()) {
      return NextResponse.json(
        { success: false, message: "Order item ID is required." },
        { status: 400 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    const validation = updateSellerOrderStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order status.",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const result = await updateSellerOrderItemStatus(
      store.id,
      orderItemId,
      validation.data.status as ItemStatus,
    );

    return NextResponse.json({
      success: true,
      message: result.message,
      orderItem: result,
    });
  } catch (error) {
    if (error instanceof SellerOrderServiceError) {
      let status = 400;

      if (error.code === "ORDER_ITEM_NOT_FOUND") {
        status = 404;
      } else if (error.code === "ORDER_ITEM_UPDATE_CONFLICT") {
        status = 409;
      }

      return NextResponse.json(
        { success: false, message: error.message },
        { status },
      );
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "UNAUTHORIZED"
    ) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 },
      );
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "FORBIDDEN"
    ) {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 },
      );
    }

    console.error("UPDATE SELLER ORDER STATUS ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update order status." },
      { status: 500 },
    );
  }
}
