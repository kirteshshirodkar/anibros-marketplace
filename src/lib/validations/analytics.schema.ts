
import { z } from "zod";
import { AnalyticsEventType } from "@/generated/prisma/client";

export const trackAnalyticsEventSchema = z.object({
  type: z.enum([
    AnalyticsEventType.IMPRESSION,
    AnalyticsEventType.PRODUCT_VIEW,
    AnalyticsEventType.ADD_TO_CART,
    AnalyticsEventType.WISHLIST_ADD,
  ]),

  productId: z.string().cuid(),

  metadata: z.record(
    z.string(),
    z.unknown()
  ).optional(),
});

export type TrackAnalyticsEventSchema = z.infer<
  typeof trackAnalyticsEventSchema
>;
