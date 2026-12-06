import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireRole } from "@/lib/auth/permissions";
import { getAdminCustomers } from "@/services/admin-customer.service";

const customerQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireRole("ADMIN");

    const searchParams = request.nextUrl.searchParams;

    const query = customerQuerySchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      search: searchParams.get("search") ?? undefined,
      status: searchParams.get("status") ?? undefined,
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

    const result = await getAdminCustomers(query.data);

    return NextResponse.json({
      success: true,
      message: "Customers fetched successfully",
      data: result.customers,
      pagination: result.pagination,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return NextResponse.json(
          { success: false, message: "Unauthorized" },
          { status: 401 },
        );
      }

      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          { success: false, message: "Access denied" },
          { status: 403 },
        );
      }
    }

    console.error("Admin customers error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch customers",
      },
      { status: 500 },
    );
  }
}
