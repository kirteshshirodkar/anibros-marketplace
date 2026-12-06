
import { NextRequest, NextResponse } from "next/server";

import { requireSeller } from "@/lib/auth/seller";
import { sellerOrderQuerySchema } from "@/lib/validations/seller-order.schema";
import { getSellerOrders } from "@/services/seller-order.service";

export async function GET(request: NextRequest) {
  try {
    const { store } = await requireSeller();

    const searchParams = Object.fromEntries(
      request.nextUrl.searchParams.entries(),
    );

    const validation = sellerOrderQuerySchema.safeParse(searchParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order filters.",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const result = await getSellerOrders(store.id, validation.data);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("GET SELLER ORDERS ERROR:", error);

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

    return NextResponse.json(
      { success: false, message: "Failed to fetch orders." },
      { status: 500 },
    );
  }
}
