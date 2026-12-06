
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireRole } from "@/lib/auth/permissions";
import { updateCustomerStatus } from "@/services/admin-customer.service";

const updateStatusSchema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED"]),
});

interface RouteContext {
  params: Promise<{
    customerId: string;
  }>;
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    await requireRole("ADMIN");

    const { customerId } = await params;

    if (!customerId) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer ID is required",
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
          message: "Invalid customer status",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const customer = await updateCustomerStatus(
      customerId,
      validation.data.status,
    );

    if (!customer) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer not found",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message:
        validation.data.status === "SUSPENDED"
          ? "Customer suspended successfully"
          : "Customer restored successfully",
      customer,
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

    console.error("Update customer status error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update customer status",
      },
      { status: 500 },
    );
  }
}
