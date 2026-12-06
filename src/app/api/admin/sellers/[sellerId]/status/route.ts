
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireRole } from "@/lib/auth/permissions";
import { updateSellerStatus } from "@/services/admin-seller.service";

const updateStatusSchema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED"]),
});

interface RouteContext {
  params: Promise<{
    sellerId: string;
  }>;
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    await requireRole("ADMIN");

    const { sellerId } = await params;

    if (!sellerId) {
      return NextResponse.json(
        {
          success: false,
          message: "Seller ID is required",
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

    const validation = updateStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid seller status",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const seller = await updateSellerStatus(
      sellerId,
      validation.data.status,
    );

    if (!seller) {
      return NextResponse.json(
        {
          success: false,
          message: "Seller not found",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message:
        validation.data.status === "SUSPENDED"
          ? "Seller and store suspended successfully"
          : "Seller and store restored successfully",
      seller,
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

    console.error("Update seller status error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update seller status",
      },
      { status: 500 },
    );
  }
}
