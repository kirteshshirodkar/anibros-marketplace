
import { NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/permissions";
import { getAdminAnalytics } from "@/services/admin-analytics.service";

export async function GET() {
  try {
    await requireRole("ADMIN");

    const analytics = await getAdminAnalytics();

    return NextResponse.json({
      success: true,
      ...analytics,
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

    console.error("Admin analytics API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch admin analytics.",
      },
      { status: 500 },
    );
  }
}
