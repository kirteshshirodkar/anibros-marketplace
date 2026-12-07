
"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics/track-event";

export function useProductImpression(productId: string) {
  const elementRef = useRef<HTMLDivElement>(null);
  const trackedRef = useRef(false);

  useEffect(() => {
    const element = elementRef.current;

    if (!element || !productId || trackedRef.current) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.5 &&
          !trackedRef.current
        ) {
          trackedRef.current = true;

          observer.disconnect();

          void trackEvent({
            type: "IMPRESSION",
            productId,
            metadata: {
              source: "product_listing",
            },
          });
        }
      },
      {
        threshold: 0.5,
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [productId]);

  return elementRef;
}
