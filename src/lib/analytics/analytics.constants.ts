
import { AnalyticsEventType } from "@/generated/prisma/client";

export const TRACKABLE_ANALYTICS_EVENTS = [
  AnalyticsEventType.IMPRESSION,
  AnalyticsEventType.PRODUCT_VIEW,
  AnalyticsEventType.ADD_TO_CART,
  AnalyticsEventType.WISHLIST_ADD,
] as const;

export const ANALYTICS_SESSION_COOKIE = "analytics_session";

export const ANALYTICS_SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export const ANALYTICS_METADATA_MAX_SIZE = 2048;
