
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireRole } from "@/lib/auth/permissions";
import { updateProductModerationStatus } from "@/services/admin-product.service";

const statusSchema = z.object({
  status: z.enum(["ACTIVE", "ON_HOLD"]),
});

interface RouteContext {
  params: Promise<{
    productId: string;
  }>;
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    await requireRole("ADMIN");

    const { productId } = await params;

    if (!productId?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Product ID is required",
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

    const validation = statusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product status",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const updatedProduct = await updateProductModerationStatus(
      productId,
      validation.data.status,
    );

    if (!updatedProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          validation.data.status === "ON_HOLD"
            ? "Product placed on hold successfully"
            : "Product restored successfully",
        data: updatedProduct,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 },
      );
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Admin access required" },
        { status: 403 },
      );
    }

    if (error instanceof Error && error.message === "PRODUCT_ARCHIVED") {
      return NextResponse.json(
        {
          success: false,
          message: "Archived products cannot be modified through moderation",
        },
        { status: 409 },
      );
    }

    console.error(
      "PATCH /api/admin/products/[productId]/status error:",
      error,
    );

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
