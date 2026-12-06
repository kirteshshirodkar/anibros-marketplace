
import prisma from "@/lib/prisma";
import type { UpdateSellerSubscriptionInput } from "@/lib/validations/seller-subscription.schema";

export async function updateSellerSubscription(
  storeId: string,
  input: UpdateSellerSubscriptionInput
) {
  return prisma.$transaction(async (tx) => {
    const plan = await tx.subscriptionPlan.findUnique({
      where: {
        type: input.planType,
      },
      select: {
        id: true,
        type: true,
        productLimit: true,
        analyticsDays: true,
      },
    });

    if (!plan) {
      throw new Error("PLAN_NOT_FOUND");
    }

    const subscription = await tx.sellerSubscription.findUnique({
      where: {
        storeId,
      },
      select: {
        id: true,
        planId: true,
      },
    });

    if (!subscription) {
      throw new Error("SUBSCRIPTION_NOT_FOUND");
    }

    if (subscription.planId === plan.id) {
      return {
        plan,
        unchanged: true,
      };
    }

    await tx.sellerSubscription.update({
      where: {
        storeId,
      },
      data: {
        planId: plan.id,
      },
    });

    return {
      plan,
      unchanged: false,
    };
  });
}
