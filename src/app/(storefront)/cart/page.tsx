
import StorefrontCart from "@/components/cart/StorefrontCart";

export default function CartPage() {
  return (
    <main className="min-h-screen bg-[#F5F1E8]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Page heading */}
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A7835B]">
            Your Shopping Experience
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#292923] sm:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-3 text-sm text-[#8C887F]">
            Review your selected products before proceeding
            to checkout.
          </p>
        </div>

        <StorefrontCart />
      </div>
    </main>
  );
}
