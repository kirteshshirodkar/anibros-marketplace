
import Link from "next/link";

interface CartSummaryProps {
  itemCount: number;
  subtotal: string;
  hasUnavailableItems: boolean;
}

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export default function CartSummary({
  itemCount,
  subtotal,
  hasUnavailableItems,
}: CartSummaryProps) {
  return (
    <aside className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-6 shadow-[7px_7px_16px_#ded9d0,-7px_-7px_16px_#ffffff]">
      <h2 className="text-xl font-bold text-[#292923]">
        Order Summary
      </h2>

      <div className="mt-6 space-y-4">
        <div className="flex justify-between text-sm text-[#777166]">
          <span>Items ({itemCount})</span>
          <span>{currency.format(Number(subtotal))}</span>
        </div>

        <div className="flex justify-between text-sm text-[#777166]">
          <span>Shipping</span>
          <span className="font-medium text-[#A7835B]">
            Calculated at checkout
          </span>
        </div>

        <div className="border-t border-[#E5DED2] pt-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#292923]">
              Subtotal
            </span>
            <span className="text-xl font-bold text-[#292923]">
              {currency.format(Number(subtotal))}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#8C887F]">
            Final shipping charges and payable total will be
            calculated during checkout.
          </p>
        </div>
      </div>

      {hasUnavailableItems && (
        <p className="mt-5 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
          Please remove unavailable items or adjust their
          quantities before proceeding.
        </p>
      )}

      <Link
        href="/checkout"
        aria-disabled={hasUnavailableItems}
        onClick={(event) => {
          if (hasUnavailableItems) {
            event.preventDefault();
          }
        }}
        className={`mt-6 flex w-full items-center justify-center rounded-xl px-5 py-3.5 text-sm font-bold transition ${
          hasUnavailableItems
            ? "cursor-not-allowed bg-[#D8D1C5] text-[#8C887F]"
            : "bg-[#292923] text-[#F5F1E8] shadow-[4px_4px_9px_#ded9d0,-4px_-4px_9px_#ffffff] hover:bg-[#A7835B]"
        }`}
      >
        Proceed to Checkout
        <span className="ml-2">→</span>
      </Link>

      <Link
        href="/products"
        className="mt-4 block text-center text-sm font-semibold text-[#A7835B] transition hover:text-[#292923]"
      >
        Continue Shopping
      </Link>
    </aside>
  );
}
