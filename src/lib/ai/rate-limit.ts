
import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

import { getCurrentUser } from "@/lib/auth/session";

type AIFeature = "chat" | "compare";

const RATE_LIMITS = {
  chat: {
    requests: 10,
    window: "1 m",
  },
  compare: {
    requests: 5,
    window: "1 m",
  },
} as const;

let redis: Redis | null = null;

let limiters: Record<AIFeature, Ratelimit> | null = null;

function getRateLimiters() {
  if (limiters) return limiters;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error("Upstash Redis environment variables are missing.");
  }

  redis = new Redis({ url, token });

  limiters = {
    chat: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(
        RATE_LIMITS.chat.requests,
        RATE_LIMITS.chat.window,
      ),
      prefix: "anibros:ai:chat",
    }),

    compare: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(
        RATE_LIMITS.compare.requests,
        RATE_LIMITS.compare.window,
      ),
      prefix: "anibros:ai:compare",
    }),
  };

  return limiters;
}

function getClientIdentifier(
  request: NextRequest,
  userId?: string,
): string {
  if (userId) {
    return `user:${userId}`;
  }

  const ip =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";

  return `ip:${ip}`;
}

export async function enforceAIRateLimit(
  request: NextRequest,
  feature: AIFeature,
) {
  try {
    const user = await getCurrentUser();

    const identifier = getClientIdentifier(
      request,
      user?.id,
    );

    const limiter = getRateLimiters()[feature];

    const result = await limiter.limit(identifier);

    const headers = new Headers({
      "X-RateLimit-Limit": String(result.limit),
      "X-RateLimit-Remaining": String(result.remaining),
      "X-RateLimit-Reset": String(result.reset),
    });

    if (!result.success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((result.reset - Date.now()) / 1000),
      );

      headers.set("Retry-After", String(retryAfter));

      return {
        success: false as const,
        response: NextResponse.json(
          {
            success: false,
            code: "AI_RATE_LIMIT_EXCEEDED",
            message:
              feature === "chat"
                ? "You have sent too many AI questions. Please try again shortly."
                : "You have requested too many product comparisons. Please try again shortly.",
            retryAfter,
          },
          {
            status: 429,
            headers,
          },
        ),
      };
    }

    return {
      success: true as const,
      headers,
    };
  } catch (error) {
    // Fail closed: never allow AI requests when
    // rate limiting cannot be verified.
    console.error("AI rate limiter error:", error);

    return {
      success: false as const,
      response: NextResponse.json(
        {
          success: false,
          message: "AI service is temporarily unavailable. Please try again later.",
        },
        { status: 503 },
      ),
    };
  }
}
