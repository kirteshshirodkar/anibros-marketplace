
import { NextRequest, NextResponse } from "next/server";

import { requireSeller } from "@/lib/auth/seller";

import {
  sellerInventoryQuerySchema,
} from "@/lib/validations/seller-inventory.schema";

import {
  getSellerInventory,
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

  console.error("Seller inventory API error:", error);

  return NextResponse.json(
    {
      success: false,
      message: "Something went wrong",
    },
    { status: 500 },
  );
}

export async function GET(request: NextRequest) {
  try {
    const { store } = await requireSeller();

    const searchParams = Object.fromEntries(
      request.nextUrl.searchParams.entries(),
    );

    const validation =
      sellerInventoryQuerySchema.safeParse(searchParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid inventory filters",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const result = await getSellerInventory(
      store.id,
      validation.data,
    );

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
