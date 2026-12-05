import { NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/permissions";
import { getCustomerOrder } from "@/services/order.service";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const user = await requireRole("CUSTOMER");
    const { orderId } = await params;

    const order = await getCustomerOrder(user.id, orderId);

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount.toString(),
        createdAt: order.createdAt.toISOString(),

        address: {
          fullName: order.address.fullName,
          phone: order.address.phone,
          line1: order.address.line1,
          line2: order.address.line2,
          city: order.address.city,
          state: order.address.state,
          postalCode: order.address.postalCode,
          country: order.address.country,
        },

        items: order.items.map((item) => ({
          id: item.id,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice.toString(),
          status: item.status,
          lineTotal: (Number(item.unitPrice) * item.quantity).toFixed(2),
        })),
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return NextResponse.json(
          { success: false, message: "Please log in." },
          { status: 401 },
        );
      }

      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          { success: false, message: "Access denied." },
          { status: 403 },
        );
      }
    }

    console.error("Get order error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve order details.",
      },
      { status: 500 },
    );
  }
}
