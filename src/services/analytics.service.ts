
import "server-only";

import {
  AnalyticsEventType,
  Prisma,
  ProductStatus,
} from "@/generated/prisma/client";

import prisma from "@/lib/prisma";

import type {
  TrackAnalyticsEventInput,
  TrackAnalyticsEventResult,
} from "@/lib/analytics/analytics.types";

export async function trackAnalyticsEvent(
  input: TrackAnalyticsEventInput,
  userId?: string | null,
): Promise<TrackAnalyticsEventResult> {
  // Verify product exists and is active
  const product = await prisma.product.findFirst({
    where: {
      id: input.productId,
      status: ProductStatus.ACTIVE,
    },
    select: {
      id: true,
    },
  });

  if (!product) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  const event = await prisma.analyticsEvent.create({
    data: {
      type: input.type,
      productId: input.productId,
      userId: userId ?? null,
      sessionId: input.sessionId ?? null,
      metadata: input.metadata
        ? (input.metadata as Prisma.InputJsonValue)
        : Prisma.JsonNull,
    },
    select: {
      id: true,
      type: true,
      productId: true,
      createdAt: true,
    },
  });

  return event;
}

// Retrieve product engagement statistics
export async function getProductEngagement(
  productId: string,
  startDate: Date,
  endDate: Date,
) {
  const events = await prisma.analyticsEvent.groupBy({
    by: ["type"],
    where: {
      productId,
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
    _count: {
      id: true,
    },
  });

  return {
    impressions: events.find(
      (event) => event.type === AnalyticsEventType.IMPRESSION,
    )?._count.id ?? 0,

    views: events.find(
      (event) => event.type === AnalyticsEventType.PRODUCT_VIEW,
    )?._count.id ?? 0,

    addToCart: events.find(
      (event) => event.type === AnalyticsEventType.ADD_TO_CART,
    )?._count.id ?? 0,

    wishlistAdds: events.find(
      (event) => event.type === AnalyticsEventType.WISHLIST_ADD,
    )?._count.id ?? 0,
  };
}
