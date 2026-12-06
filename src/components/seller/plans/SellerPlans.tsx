import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PlanCard from "./PlanCard";
import PlanActionButton from "./PlanActionButton";

interface Plan {
  id: string;
  type: string;
  productLimit: number;
  analyticsDays: number;
}

interface SellerPlansProps {
  plans: Plan[];
  currentPlanId: string;
}

export default function SellerPlans({
  plans,
  currentPlanId,
}: SellerPlansProps) {
  return (
    <main className="min-h-screen bg-[#F3F0E8] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <Link
          href="/seller/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#777368] transition hover:text-[#292923]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <section className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8B704B]">
            AniBros Seller Plans
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#292923] sm:text-4xl">
            Choose the right plan for your store
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#777368] sm:text-base">
            Start with the essentials or unlock more capacity as your business
            grows.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2 md:items-stretch">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlanId;

            return (
              <PlanCard
                key={plan.id}
                planName={plan.type}
                productLimit={plan.productLimit}
                analyticsDays={plan.analyticsDays}
                isCurrent={isCurrent}
                isRecommended={plan.type === "PRO"}
              >
                {!isCurrent && (
                  <PlanActionButton planType={plan.type as "FREE" | "PRO"} />
                )}
              </PlanCard>
            );
          })}
        </section>

        <p className="text-center text-xs text-[#918B7E]">
          Plan limits are based on your current AniBros subscription.
        </p>
      </div>
    </main>
  );
}
