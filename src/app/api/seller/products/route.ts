
import { NextRequest, NextResponse } from "next/server";

import { requireSeller } from "@/lib/auth/seller";
import {
  sellerProductQuerySchema,
  createSellerProductSchema,
} from "@/lib/validations/seller-product.schema";
import {
  getSellerProducts,
  createSellerProduct,
} from "@/services/seller-product.service";

export const runtime = "nodejs";

function errorResponse(error: unknown) {
  const message =
    error instanceof Error ? error.message : "INTERNAL_SERVER_ERROR";

  const errors: Record<string, { status: number; message: string }> = {
    UNAUTHORIZED: { status: 401, message: "Please log in" },
    FORBIDDEN: { status: 403, message: "Seller access required" },
    STORE_NOT_FOUND: { status: 404, message: "Store not found" },
    STORE_NOT_ACTIVE: { status: 403, message: "Your store is not active" },
    CATEGORY_NOT_FOUND: { status: 404, message: "Category not found" },
    PRODUCT_LIMIT_REACHED: {
      status: 403,
      message: "Your plan's product limit has been reached",
    },
    SUBSCRIPTION_NOT_FOUND: {
      status: 400,
      message: "Seller subscription not found",
    },
  };

  const knownError = errors[message];

  if (knownError) {
    return NextResponse.json(
      { success: false, message: knownError.message },
      { status: knownError.status }
    );
  }

  console.error("Seller products API error:", error);

  return NextResponse.json(
    { success: false, message: "Something went wrong" },
    { status: 500 }
  );
}

export async function GET(request: NextRequest) {
  try {
    const { store } = await requireSeller();

    const searchParams = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const validation = sellerProductQuerySchema.safeParse(searchParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product filters",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const result = await getSellerProducts(
      store.id,
      validation.data
    );

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { store } = await requireSeller();

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const validation = createSellerProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product information",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const product = await createSellerProduct(
      store.id,
      validation.data
    );

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error);
  }
}
