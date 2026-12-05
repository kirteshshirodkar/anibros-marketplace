import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/permissions";
import { createAddressSchema } from "@/lib/validations/address.schema";
import {
  updateCustomerAddress,
  deleteCustomerAddress,
  AddressServiceError,
} from "@/services/address.service";

interface RouteContext {
  params: Promise<{
    addressId: string;
  }>;
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const user = await requireRole("CUSTOMER");
    const { addressId } = await params;
    const body = await request.json();

    const validation = createAddressSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your address details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const address = await updateCustomerAddress(
      user.id,
      addressId,
      validation.data
    );

    return NextResponse.json({
      success: true,
      message: "Address updated successfully.",
      address,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { success: false, message: "Please log in to continue." },
        { status: 401 }
      );
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "You are not allowed to perform this action." },
        { status: 403 }
      );
    }

    if (error instanceof AddressServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        {
          status: error.code === "ADDRESS_NOT_FOUND" ? 404 : 400,
        }
      );
    }

    console.error("Update address error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update address." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const user = await requireRole("CUSTOMER");
    const { addressId } = await params;

    await deleteCustomerAddress(user.id, addressId);

    return NextResponse.json({
      success: true,
      message: "Address deleted successfully.",
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { success: false, message: "Please log in to continue." },
        { status: 401 }
      );
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "You are not allowed to perform this action." },
        { status: 403 }
      );
    }

    if (error instanceof AddressServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        {
          status: error.code === "ADDRESS_NOT_FOUND" ? 404 : 409,
        }
      );
    }

    console.error("Delete address error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete address." },
      { status: 500 }
    );
  }
}