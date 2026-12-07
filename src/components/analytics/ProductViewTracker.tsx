"use client";

import { useProductView } from "@/hooks/analytics/useProductView";

interface ProductViewTrackerProps {
  productId: string;
}

export default function ProductViewTracker({
  productId,
}: ProductViewTrackerProps) {
  useProductView(productId);

  return null;
}