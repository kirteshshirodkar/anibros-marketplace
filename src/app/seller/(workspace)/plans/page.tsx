
import { redirect } from "next/navigation";

import prisma from "@/lib/prisma";
import { requireSeller } from "@/lib/auth/seller";
import SellerPlans from "@/components/seller/plans/SellerPlans";

export default async function SellerPlansPage() {
  const { store } = await requireSeller();

  const [plans, subscription] = await Promise.all([
    prisma.subscriptionPlan.findMany({
      orderBy: {
        productLimit: "asc",
      },
      select: {
        id: true,
        type: true,
        productLimit: true,
        analyticsDays: true,
      },
    }),

    prisma.sellerSubscription.findUnique({
      where: {
        storeId: store.id,
      },
      select: {
        planId: true,
      },
    }),
  ]);

  if (!subscription) {
    redirect("/seller/dashboard");
  }

  return (
    <SellerPlans
      plans={plans}
      currentPlanId={subscription.planId}
    />
  );
}
