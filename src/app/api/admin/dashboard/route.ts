
import { NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/permissions";
import { getAdminDashboardStats } from "@/services/admin-dashboard.service";

export async function GET() {
  try {
    await requireRole("ADMIN");

    const dashboard = await getAdminDashboardStats();

    return NextResponse.json({
      success: true,
      ...dashboard,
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

    console.error("Admin dashboard error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch dashboard statistics",
      },
      { status: 500 },
    );
  }
}
