
import { Check, Crown, Package } from "lucide-react";

interface PlanCardProps {
  planName: string;
  productLimit: number;
  analyticsDays: number;
  isCurrent: boolean;
  isRecommended?: boolean;
  children?: React.ReactNode;
}

export default function PlanCard({
  planName,
  productLimit,
  analyticsDays,
  isCurrent,
  isRecommended = false,
  children,
}: PlanCardProps) {
  const isPro = planName === "PRO";

  const features = [
    `${productLimit} product listings`,
    `${analyticsDays} days of analytics history`,
    "Store management",
    "Inventory management",
    "Order management",
  ];

  return (
    <section
      className={`relative flex h-full flex-col rounded-2xl border p-6 ${
        isRecommended
          ? "border-[#B69A70] bg-[#EAE7DF] shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]"
          : "border-white/60 bg-[#EAE7DF]"
      }`}
    >
      {isRecommended && (
        <span className="absolute -top-3 right-6 rounded-full bg-[#B69A70] px-3 py-1 text-xs font-semibold text-white">
          Recommended
        </span>
      )}

      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1E8D9]">
          {isPro ? (
            <Crown className="text-[#8B704B]" size={22} />
          ) : (
            <Package className="text-[#8B704B]" size={22} />
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold text-[#292923]">
            {planName}
          </h2>
          <p className="text-sm text-[#777368]">
            {isPro ? "For growing businesses" : "Get started with AniBros"}
          </p>
        </div>
      </div>

      <div className="mt-7">
        <p className="text-3xl font-bold text-[#292923]">
          {isPro ? "Pro" : "Free"}
        </p>
        <p className="mt-1 text-sm text-[#777368]">
          {isPro
            ? "More room to grow your business."
            : "Everything you need to start selling."}
        </p>
      </div>

      <div className="my-6 h-px bg-[#D8D4CA]" />

      <p className="mb-4 text-sm font-semibold text-[#292923]">
        What's included
      </p>

      <ul className="flex-1 space-y-4">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-3 text-sm text-[#777368]"
          >
            <Check
              size={17}
              className="mt-0.5 shrink-0 text-[#8B704B]"
            />
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {isCurrent ? (
          <div className="rounded-xl border border-[#B69A70] bg-[#F1E8D9] px-4 py-3 text-center text-sm font-semibold text-[#8B704B]">
            Current Plan
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
