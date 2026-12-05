
import { NextRequest, NextResponse } from "next/server";
import { requireSeller } from "@/lib/auth/seller";
import { updateStoreSchema } from "@/lib/validations/store.schema";
import {
  getSellerStore,
  updateSellerStore,
} from "@/services/store.service";

export const runtime = "nodejs";

// GET SELLER STORE
export async function GET() {
  try {
    const { store: sellerStore } = await requireSeller();

    const store = await getSellerStore(sellerStore.id);

    return NextResponse.json({
      success: true,
      store,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return NextResponse.json(
          { success: false, message: "Authentication required" },
          { status: 401 }
        );
      }

      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          { success: false, message: "Seller access required" },
          { status: 403 }
        );
      }

      if (error.message === "STORE_NOT_FOUND") {
        return NextResponse.json(
          { success: false, message: "Store not found" },
          { status: 404 }
        );
      }
    }

    console.error("GET SELLER STORE ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to retrieve store" },
      { status: 500 }
    );
  }
}

// UPDATE SELLER STORE
export async function PATCH(request: NextRequest) {
  try {
    const { store: sellerStore } = await requireSeller();

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const validation = updateStoreSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid store information",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const store = await updateSellerStore(
      sellerStore.id,
      validation.data
    );

    return NextResponse.json({
      success: true,
      message: "Store updated successfully",
      store,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return NextResponse.json(
          { success: false, message: "Authentication required" },
          { status: 401 }
        );
      }

      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          { success: false, message: "Seller access required" },
          { status: 403 }
        );
      }

      if (error.message === "STORE_NOT_FOUND") {
        return NextResponse.json(
          { success: false, message: "Store not found" },
          { status: 404 }
        );
      }

      if (error.message === "STORE_SLUG_ALREADY_EXISTS") {
        return NextResponse.json(
          { success: false, message: "This store URL is already taken" },
          { status: 409 }
        );
      }
    }

    console.error("UPDATE SELLER STORE ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update store" },
      { status: 500 }
    );
  }
}
