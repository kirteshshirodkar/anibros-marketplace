
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { getSellerAnalytics } from "@/services/seller-analytics.service";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required",
        },
        { status: 401 },
      );
    }

    if (user.role !== "SELLER") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied",
        },
        { status: 403 },
      );
    }

    const store = await prisma.store.findUnique({
      where: {
        ownerId: user.id,
      },
      select: {
        id: true,
      },
    });

    if (!store) {
      return NextResponse.json(
        {
          success: false,
          message: "Seller store not found",
        },
        { status: 404 },
      );
    }

    const analytics = await getSellerAnalytics(store.id);

    return NextResponse.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error("Seller analytics API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch seller analytics",
      },
      { status: 500 },
    );
  }
}
