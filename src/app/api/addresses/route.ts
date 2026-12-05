
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/permissions";
import { createAddressSchema } from "@/lib/validations/address.schema";
import {
  createCustomerAddress,
  getCustomerAddresses,
} from "@/services/address.service";

export const runtime = "nodejs";

function handleApiError(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        {
          success: false,
          message: "Please log in to continue.",
        },
        { status: 401 }
      );
    }

    if (error.message === "FORBIDDEN") {
      return NextResponse.json(
        {
          success: false,
          message: "You do not have permission to perform this action.",
        },
        { status: 403 }
      );
    }
  }

  console.error("Address API error:", error);

  return NextResponse.json(
    {
      success: false,
      message: "Something went wrong. Please try again.",
    },
    { status: 500 }
  );
}

// GET /api/addresses
export async function GET() {
  try {
    const user = await requireRole("CUSTOMER");

    const addresses = await getCustomerAddresses(user.id);

    return NextResponse.json({
      success: true,
      addresses,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/addresses
export async function POST(request: NextRequest) {
  try {
    const user = await requireRole("CUSTOMER");

    const body = await request.json();

    const validation = createAddressSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid address details.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const address = await createCustomerAddress(
      user.id,
      validation.data
    );

    return NextResponse.json(
      {
        success: true,
        message: "Address added successfully.",
        address,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
