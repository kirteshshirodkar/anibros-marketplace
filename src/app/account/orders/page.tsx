import CustomerOrderHistory from "@/components/account/CustomerOrderHistory";

export default function CustomerOrdersPage() {
  return (
    <main className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A7835B]">
            Your Account
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#292923] sm:text-4xl">
            My Orders
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#8C887F]">
            View your previous purchases and keep track of your orders.
          </p>
        </div>

        <CustomerOrderHistory />
      </div>
    </main>
  );
}