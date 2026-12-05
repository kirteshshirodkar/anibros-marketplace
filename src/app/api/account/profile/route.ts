import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/permissions";
import { updateProfileSchema } from "@/lib/validations/profile.schema";
import {
  updateCustomerProfile,
  ProfileServiceError,
} from "@/services/profile.service";

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireRole("CUSTOMER");
    const body = await request.json();

    const validation = updateProfileSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your profile details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updatedUser = await updateCustomerProfile(
      user.id,
      validation.data
    );

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedUser,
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

    if (error instanceof ProfileServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        {
          status:
            error.code === "EMAIL_ALREADY_EXISTS" ? 409 : 400,
        }
      );
    }

    console.error("Update customer profile error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update your profile." },
      { status: 500 }
    );
  }
}