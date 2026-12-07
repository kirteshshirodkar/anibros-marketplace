
"use client";

import type { ReactNode } from "react";
import { useProductImpression } from "@/hooks/analytics/useProductImpression";

interface ProductImpressionTrackerProps {
  productId: string;
  children: ReactNode;
  className?: string;
}

export default function ProductImpressionTracker({
  productId,
  children,
  className,
}: ProductImpressionTrackerProps) {
  const ref = useProductImpression(productId);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
