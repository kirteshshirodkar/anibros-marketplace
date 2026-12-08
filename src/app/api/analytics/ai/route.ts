
import { NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/permissions";
import { getAIAnalytics } from "@/services/ai-analytics.service";

export async function GET() {
  try {
    await requireRole("ADMIN");

    const analytics = await getAIAnalytics();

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

    console.error("AI analytics API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch AI analytics.",
      },
      { status: 500 },
    );
  }
}
