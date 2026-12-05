
import Link from "next/link";
import {
  ArrowRight,
  Package,
  ShoppingBag,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import ProfileForm from "@/components/account/ProfileForm";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  return (
    <main className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A7835B]">
            Account Overview
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#292923] sm:text-4xl">
            Welcome back, {user.name}!
          </h1>

          <p className="mt-3 text-sm text-[#8C887F]">
            Manage your account and keep track of your shopping activity.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile Form */}
          <div className="lg:col-span-2">
            <ProfileForm
              initialName={user.name}
              initialEmail={user.email}
            />
          </div>

          {/* Shopping Card */}
          <section className="flex flex-col rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-6 shadow-[6px_6px_14px_#ded8ce,-6px_-6px_14px_#ffffff]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#292923] text-[#F5F1E8]">
              <ShoppingBag className="h-5 w-5" />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-[#292923]">
              Continue Shopping
            </h2>

            <p className="mt-2 flex-1 text-sm leading-6 text-[#8C887F]">
              Explore our collection and discover products you'll love.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center justify-between rounded-xl bg-[#292923] px-4 py-3 text-sm font-medium text-[#F5F1E8] transition hover:bg-[#45453D]"
            >
              Browse Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        </div>

        {/* Orders Section */}
        <section className="mt-6 rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-6 shadow-[6px_6px_14px_#ded8ce,-6px_-6px_14px_#ffffff]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#292923] text-[#F5F1E8]">
                <Package className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-semibold text-[#292923]">
                  Your Orders
                </h2>
                <p className="mt-1 text-sm text-[#8C887F]">
                  View purchases and track your order statuses.
                </p>
              </div>
            </div>

            <Link
              href="/account/orders"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#A7835B] px-5 py-3 text-sm font-medium text-[#292923] transition hover:bg-[#A7835B] hover:text-white"
            >
              View All Orders
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
