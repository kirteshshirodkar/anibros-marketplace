
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { productQuerySchema } from "@/lib/validations/product.schema";
import { getProducts } from "@/services/product.service";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const searchParams = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const validation = productQuerySchema.safeParse(searchParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product query parameters",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const result = await getProducts(validation.data);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Product listing error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch products",
      },
      { status: 500 }
    );
  }
}
