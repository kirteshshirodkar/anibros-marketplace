
"use client";

import type { TrackableAnalyticsEvent } from "@/lib/analytics/analytics.types";

interface TrackEventOptions {
  type: TrackableAnalyticsEvent;
  productId: string;
  metadata?: Record<string, unknown>;
}

export async function trackEvent({
  type,
  productId,
  metadata,
}: TrackEventOptions): Promise<boolean> {
  try {
    const response = await fetch("/api/analytics/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      keepalive: true,
      body: JSON.stringify({
        type,
        productId,
        metadata,
      }),
    });

    if (!response.ok) {
      console.error(
        `Analytics tracking failed: ${type}`,
        response.status,
      );
      return false;
    }

    return true;
  } catch (error) {
    // Analytics failures must never interrupt shopping.
    console.error("Analytics request failed:", error);
    return false;
  }
}
