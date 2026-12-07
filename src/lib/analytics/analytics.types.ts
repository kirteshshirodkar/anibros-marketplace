
import type { AnalyticsEventType } from "@/generated/prisma/client";

export type TrackableAnalyticsEvent = Exclude<
  AnalyticsEventType,
  "PURCHASE"
>;

export interface TrackAnalyticsEventInput {
  type: TrackableAnalyticsEvent;
  productId: string;
  sessionId?: string;
  metadata?: Record<string, unknown>;
}

export interface TrackAnalyticsEventResult {
  id: string;
  type: AnalyticsEventType;
  productId: string;
  createdAt: Date;
}
