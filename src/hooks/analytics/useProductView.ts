
"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics/track-event";

export function useProductView(productId: string) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!productId || trackedRef.current) {
      return;
    }

    trackedRef.current = true;

    void trackEvent({
      type: "PRODUCT_VIEW",
      productId,
      metadata: {
        source: "product_detail_page",
      },
    });
  }, [productId]);
}
