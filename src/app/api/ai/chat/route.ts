
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { askProductQuestion } from "@/services/ai.service";
import { AIProviderError } from "@/lib/ai/ai-fallback";
import { enforceAIRateLimit } from "@/lib/ai/rate-limit";

const chatSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Please enter a question.")
    .max(1000, "Question must not exceed 1000 characters."),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validation = chatSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request.",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    // Check rate limit before invoking AI.
    const rateLimit = await enforceAIRateLimit(
      request,
      "chat",
    );

    if (!rateLimit.success) {
      return rateLimit.response;
    }

    const result = await askProductQuestion({
      question: validation.data.question,
    });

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
    if (error instanceof AIProviderError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 503 },
      );
    }

    console.error("AI chat API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process your question right now.",
      },
      { status: 500 },
    );
  }
}
