
import { NextRequest, NextResponse } from "next/server";

import { requireSeller } from "@/lib/auth/seller";
import {
  updateSellerProductSchema,
} from "@/lib/validations/seller-product.schema";
import {
  getSellerProduct,
  updateSellerProduct,
  archiveSellerProduct,
} from "@/services/seller-product.service";

type RouteContext = {
  params: Promise<{ productId: string }>;
};

function handleError(error: unknown) {
  const message =
    error instanceof Error ? error.message : "INTERNAL_SERVER_ERROR";

  const errors: Record<string, { status: number; message: string }> = {
    UNAUTHORIZED: { status: 401, message: "Please log in" },
    FORBIDDEN: { status: 403, message: "Seller access required" },
    PRODUCT_NOT_FOUND: { status: 404, message: "Product not found" },
    CATEGORY_NOT_FOUND: { status: 404, message: "Category not found" },
    PRODUCT_ALREADY_ARCHIVED: {
      status: 409,
      message: "Product is already archived",
    },
  };

  const knownError = errors[message];

  if (knownError) {
    return NextResponse.json(
      { success: false, message: knownError.message },
      { status: knownError.status }
    );
  }

  console.error("Seller product API error:", error);

  return NextResponse.json(
    { success: false, message: "Something went wrong" },
    { status: 500 }
  );
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { store } = await requireSeller();
    const { productId } = await context.params;

    const product = await getSellerProduct(store.id, productId);

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { store } = await requireSeller();
    const { productId } = await context.params;

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const validation = updateSellerProductSchema.safeParse(body);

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

    const product = await updateSellerProduct(
      store.id,
      productId,
      validation.data
    );

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { store } = await requireSeller();
    const { productId } = await context.params;

    await archiveSellerProduct(store.id, productId);

    return NextResponse.json({
      success: true,
      message: "Product archived successfully",
    });
  } catch (error) {
    return handleError(error);
  }
}
