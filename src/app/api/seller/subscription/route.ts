
import { NextRequest, NextResponse } from "next/server";

import { requireSeller } from "@/lib/auth/seller";
import { updateSellerSubscriptionSchema } from "@/lib/validations/seller-subscription.schema";
import { updateSellerSubscription } from "@/services/seller-subscription.service";

export async function PATCH(request: NextRequest) {
  try {
    const { store } = await requireSeller();

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body",
        },
        { status: 400 }
      );
    }

    const validation = updateSellerSubscriptionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid subscription data",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const result = await updateSellerSubscription(
      store.id,
      validation.data
    );

    return NextResponse.json({
      success: true,
      message: result.unchanged
        ? "You are already on this plan."
        : `Your plan has been changed to ${result.plan.type}.`,
      plan: result.plan,
    });
  } catch (error) {
    console.error("Seller subscription update error:", error);

    if (error instanceof Error) {
      switch (error.message) {
        case "UNAUTHORIZED":
          return NextResponse.json(
            { success: false, message: "Please log in to continue." },
            { status: 401 }
          );

        case "FORBIDDEN":
          return NextResponse.json(
            { success: false, message: "You are not authorized." },
            { status: 403 }
          );

        case "STORE_NOT_FOUND":
          return NextResponse.json(
            { success: false, message: "Seller store not found." },
            { status: 404 }
          );

        case "PLAN_NOT_FOUND":
          return NextResponse.json(
            { success: false, message: "Selected plan not found." },
            { status: 404 }
          );

        case "SUBSCRIPTION_NOT_FOUND":
          return NextResponse.json(
            { success: false, message: "Seller subscription not found." },
            { status: 404 }
          );
      }
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update subscription. Please try again.",
      },
      { status: 500 }
    );
  }
}
