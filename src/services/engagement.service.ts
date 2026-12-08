
import "server-only";

import { AnalyticsEventType } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";

export async function getSellerEngagement(
  storeId: string,
  startDate: Date,
  endDate: Date,
) {
  const events = await prisma.analyticsEvent.findMany({
    where: {
      product: {
        is: {
          storeId,
        },
      },
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
    select: {
      type: true,
    },
  });

  const engagement = {
    impressions: 0,
    productViews: 0,
    addToCart: 0,
    wishlistAdds: 0,
  };

  for (const event of events) {
    switch (event.type) {
      case AnalyticsEventType.IMPRESSION:
        engagement.impressions++;
        break;

      case AnalyticsEventType.PRODUCT_VIEW:
        engagement.productViews++;
        break;

      case AnalyticsEventType.ADD_TO_CART:
        engagement.addToCart++;
        break;

      case AnalyticsEventType.WISHLIST_ADD:
        engagement.wishlistAdds++;
        break;
    }
  }

  return engagement;
}
