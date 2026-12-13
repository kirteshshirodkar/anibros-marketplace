
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import {
  compareProducts,
  ProductComparisonNotFoundError,
} from "@/services/ai-comparison.service";

import { AIProviderError } from "@/lib/ai/ai-fallback";
import { enforceAIRateLimit } from "@/lib/ai/rate-limit";

const compareSchema = z.object({
  slugs: z
    .array(z.string().trim().min(1).max(200))
    .min(2, "Select at least 2 products.")
    .max(4, "You can compare a maximum of 4 products.")
    .refine(
      (slugs) => new Set(slugs).size === slugs.length,
      "Duplicate products are not allowed.",
    ),

  question: z
    .string()
    .trim()
    .max(500, "Question must not exceed 500 characters.")
    .optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validation = compareSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid comparison request.",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    // Check rate limit before invoking AI.
    const rateLimit = await enforceAIRateLimit(
      request,
      "compare",
    );

    if (!rateLimit.success) {
      return rateLimit.response;
    }

    const result = await compareProducts(validation.data);

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      {
        headers: rateLimit.headers,
      },
    );
  } catch (error) {
    if (error instanceof ProductComparisonNotFoundError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
          missingSlugs: error.missingSlugs,
        },
        { status: 404 },
      );
    }

    if (error instanceof AIProviderError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 503 },
      );
    }

    console.error("AI product comparison error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to compare products right now.",
      },
      { status: 500 },
    );
  }
}
