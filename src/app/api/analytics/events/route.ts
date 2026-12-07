import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import {
  ANALYTICS_SESSION_COOKIE,
  ANALYTICS_SESSION_MAX_AGE,
} from "@/lib/analytics/analytics.constants";

import { trackAnalyticsEvent } from "@/services/analytics.service";
import { trackAnalyticsEventSchema } from "@/lib/validations/analytics.schema";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = trackAnalyticsEventSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid analytics event",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const user = await getCurrentUser();

    const existingSessionId = request.cookies.get(
      ANALYTICS_SESSION_COOKIE,
    )?.value;

    const sessionId = existingSessionId || randomUUID();

    const event = await trackAnalyticsEvent(
      {
        ...validation.data,
        sessionId,
      },
      user?.id ?? null,
    );

    const response = NextResponse.json(
      {
        success: true,
        message: "Analytics event tracked successfully",
        data: event,
      },
      { status: 201 },
    );

    if (!existingSessionId) {
      response.cookies.set(ANALYTICS_SESSION_COOKIE, sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: ANALYTICS_SESSION_MAX_AGE,
        path: "/",
      });
    }

    return response;
  } catch (error) {
    console.error("Analytics tracking error:", {
      message: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      cause: error instanceof Error ? error.cause : undefined,
    });

    if (error instanceof Error && error.message === "PRODUCT_NOT_FOUND") {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found or unavailable",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to track analytics event",
      },
      { status: 500 },
    );
  }
}
