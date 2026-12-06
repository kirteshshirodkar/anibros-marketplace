
import { NextResponse } from "next/server";

import { requireSeller } from "@/lib/auth/seller";
import {
  getSellerOrderDetails,
  SellerOrderServiceError,
} from "@/services/seller-order.service";

type RouteContext = {
  params: Promise<{
    orderId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: RouteContext,
) {
  try {
    const { store } = await requireSeller();
    const { orderId } = await context.params;

    if (!orderId?.trim()) {
      return NextResponse.json(
        { success: false, message: "Order ID is required." },
        { status: 400 },
      );
    }

    const order = await getSellerOrderDetails(store.id, orderId);

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error) {
    if (error instanceof SellerOrderServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        {
          status: error.code === "ORDER_NOT_FOUND" ? 404 : 400,
        },
      );
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "UNAUTHORIZED"
    ) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 },
      );
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "FORBIDDEN"
    ) {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 },
      );
    }

    console.error("GET SELLER ORDER DETAILS ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch order details." },
      { status: 500 },
    );
  }
}
