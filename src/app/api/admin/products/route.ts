
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireRole } from "@/lib/auth/permissions";
import { getAdminProducts } from "@/services/admin-product.service";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  status: z.enum(["ACTIVE", "ON_HOLD", "ARCHIVED"]).optional(),

  categoryId: z.string().trim().min(1).optional(),

  storeId: z.string().trim().min(1).optional(),

  sellerId: z.string().trim().min(1).optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireRole("ADMIN");

    const searchParams = request.nextUrl.searchParams;

    const query = querySchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      search: searchParams.get("search") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      categoryId: searchParams.get("categoryId") ?? undefined,
      storeId: searchParams.get("storeId") ?? undefined,
      sellerId: searchParams.get("sellerId") ?? undefined,
    });

    if (!query.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid query parameters",
          errors: query.error.flatten(),
        },
        { status: 400 },
      );
    }

    const result = await getAdminProducts(query.data);

    return NextResponse.json(
      {
        success: true,
        message: "Products fetched successfully",
        data: result.products,
        pagination: result.pagination,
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

    console.error("GET /api/admin/products error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
