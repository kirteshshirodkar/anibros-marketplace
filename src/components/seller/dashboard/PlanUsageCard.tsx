
import Link from "next/link";
import { ArrowRight, Crown, Package } from "lucide-react";

interface PlanUsageCardProps {
  productCount: number;
  productLimit: number;
  planName: string;
}

export default function PlanUsageCard({
  productCount,
  productLimit,
  planName,
}: PlanUsageCardProps) {
  const percentage =
    productLimit > 0
      ? Math.min((productCount / productLimit) * 100, 100)
      : 0;

  const remaining = Math.max(productLimit - productCount, 0);
  const isLimitReached = productCount >= productLimit;

  return (
    <section className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-6 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F1E8D9]">
            {planName === "PRO" ? (
              <Crown size={23} className="text-[#8B704B]" />
            ) : (
              <Package size={23} className="text-[#8B704B]" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-[#292923]">
                Your Plan
              </h2>

              <span className="rounded-full bg-[#F1E8D9] px-3 py-1 text-xs font-semibold text-[#8B704B]">
                {planName}
              </span>
            </div>

            <p className="mt-1 text-sm text-[#777368]">
              Monitor your product usage and plan capacity.
            </p>
          </div>
        </div>

        {planName === "FREE" && (
          <Link
            href="/seller/plans"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#454538]"
          >
            Upgrade to Pro
            <ArrowRight size={16} />
          </Link>
        )}
      </div>

      <div className="mt-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#918B7E]">
              Products used
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-[#292923]">
              {productCount}
              <span className="text-base font-medium text-[#918B7E]">
                {" "}/ {productLimit}
              </span>
            </p>
          </div>

          <p className="text-sm font-medium text-[#777368]">
            {Math.round(percentage)}%
          </p>
        </div>

        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#D8D4CA]">
          <div
            className={`h-full rounded-full transition-all ${
              isLimitReached ? "bg-red-500" : "bg-[#B69A70]"
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="mt-3 text-sm text-[#777368]">
          {isLimitReached
            ? "You've reached your product limit."
            : `${remaining} product ${
                remaining === 1 ? "slot" : "slots"
              } remaining.`}
        </p>
      </div>
    </section>
  );
}
