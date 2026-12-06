
import { NextRequest, NextResponse } from "next/server";

import { requireSeller } from "@/lib/auth/seller";

import {
  updateInventorySchema,
} from "@/lib/validations/seller-inventory.schema";

import {
  updateSellerInventory,
} from "@/services/seller-inventory.service";

function errorResponse(error: unknown) {
  const message =
    error instanceof Error ? error.message : "INTERNAL_SERVER_ERROR";

  const errors: Record<
    string,
    { status: number; message: string }
  > = {
    UNAUTHORIZED: {
      status: 401,
      message: "Please log in",
    },
    FORBIDDEN: {
      status: 403,
      message: "Seller access required",
    },
    STORE_NOT_FOUND: {
      status: 404,
      message: "Store not found",
    },
    PRODUCT_NOT_FOUND: {
      status: 404,
      message: "Product not found",
    },
    VARIANT_NOT_FOUND: {
      status: 404,
      message: "Product variant not found",
    },
    PRODUCT_HAS_VARIANTS: {
      status: 400,
      message:
        "This product has variants. Update the stock of an individual variant instead.",
    },
    PRODUCT_HAS_NO_VARIANTS: {
      status: 400,
      message:
        "This product has no variants. Update its product stock instead.",
    },
  };

  const knownError = errors[message];

  if (knownError) {
    return NextResponse.json(
      {
        success: false,
        message: knownError.message,
      },
      { status: knownError.status },
    );
  }

  console.error("Seller inventory update error:", error);

  return NextResponse.json(
    {
      success: false,
      message: "Something went wrong while updating inventory",
    },
    { status: 500 },
  );
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> },
) {
  try {
    const { store } = await requireSeller();

    const { productId } = await params;

    if (!productId?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product ID",
        },
        { status: 400 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON body",
        },
        { status: 400 },
      );
    }

    const validation = updateInventorySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid inventory information",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const result = await updateSellerInventory(
      store.id,
      productId,
      validation.data,
    );

    return NextResponse.json({
      success: true,
      message: "Inventory updated successfully",
      inventory: result,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
