import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Home,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Store,
  UserRound,
  ShoppingCart,
  ChartNoAxesCombined,
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import PlanUsageCard from "@/components/seller/dashboard/PlanUsageCard";

const navigation = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Dashboard",
    href: "/seller/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Products",
    href: "/seller/products",
    icon: Package,
  },
  {
    label: "Inventory",
    href: "/seller/inventory",
    icon: Boxes,
  },
  {
    label: "Orders",
    href: "/seller/orders",
    icon: ShoppingCart,
  },
  {
    label: "Analytics",
    href: "/seller/analytics",
    icon: ChartNoAxesCombined,
  },
];

export default async function SellerDashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/seller/login");
  }

  const store = await prisma.store.findUnique({
    where: {
      ownerId: user.id,
    },
    select: {
      id: true,
      subscription: {
        select: {
          plan: {
            select: {
              type: true,
              productLimit: true,
            },
          },
        },
      },
    },
  });

  const productCount = store
    ? await prisma.product.count({
        where: {
          storeId: store.id,
          status: {
            in: ["ACTIVE", "ON_HOLD"],
          },
        },
      })
    : 0;

  const plan = store?.subscription?.plan;

  const dashboardCards = [
    {
      title: "My Store",
      description: "Manage your store and business information.",
      href: "/seller/store",
      icon: Store,
      label: "Manage Store",
    },
    {
      title: "Products",
      description: "Create, edit and manage your product listings.",
      href: "/seller/products",
      icon: Package,
      label: "Manage Products",
    },
    {
      title: "Inventory",
      description: "Monitor stock levels and update product quantities.",
      href: "/seller/inventory",
      icon: Boxes,
      label: "Manage Inventory",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F3F0E8] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Navigation */}
        <nav className="flex flex-col gap-4 rounded-2xl border border-white/60 bg-[#EAE7DF] p-4 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff] sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#292923]"
          >
            <Store size={22} className="text-[#8B704B]" />
            AniBros
            <span className="text-xs font-medium text-[#918B7E]">Seller</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = item.label === "Dashboard";

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#292923] text-white"
                      : "text-[#625D52] hover:bg-[#F3F0E8]"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Welcome Section */}
        <section className="relative overflow-hidden rounded-3xl border border-white/60 bg-[#EAE7DF] p-7 shadow-[6px_6px_18px_#d8d5ce,-6px_-6px_18px_#ffffff] sm:p-10">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-[#F1E8D9] px-4 py-1.5 text-xs font-semibold tracking-wide text-[#8B704B]">
              SELLER WORKSPACE
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#292923] sm:text-4xl">
              Welcome back, {user.name}!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#777368] sm:text-base">
              Welcome to your AniBros Seller Dashboard. Manage your store,
              products and inventory from one place.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/seller/products"
                className="inline-flex items-center gap-2 rounded-xl bg-[#292923] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#454538]"
              >
                View Products
                <ArrowRight size={16} />
              </Link>

              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D8D4CA] bg-[#F3F0E8] px-5 py-3 text-sm font-semibold text-[#625D52] transition hover:bg-white/70"
              >
                <Home size={16} />
                Visit Storefront
              </Link>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-16 hidden h-72 w-72 rounded-full border-[35px] border-[#B69A70]/10 lg:block" />
          <div className="pointer-events-none absolute -bottom-24 right-36 hidden h-56 w-56 rounded-full border-[25px] border-[#B69A70]/10 lg:block" />
        </section>

        {plan && (
          <PlanUsageCard
            productCount={productCount}
            productLimit={plan.productLimit}
            planName={plan.type}
          />
        )}

        {/* Dashboard Cards */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#292923]">
              Dashboard Overview
            </h2>
            <p className="mt-1 text-sm text-[#777368]">
              Quick access to your seller workspace.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {dashboardCards.map((card) => {
              const Icon = card.icon;

              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group rounded-2xl border border-white/60 bg-[#EAE7DF] p-6 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff] transition duration-200 hover:-translate-y-1 hover:shadow-[7px_7px_18px_#d8d5ce,-7px_-7px_18px_#ffffff]"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1E8D9]">
                      <Icon size={23} className="text-[#8B704B]" />
                    </div>

                    <ArrowRight
                      size={19}
                      className="text-[#A29C90] transition group-hover:translate-x-1 group-hover:text-[#8B704B]"
                    />
                  </div>

                  <h3 className="mt-5 text-lg font-semibold text-[#292923]">
                    {card.title}
                  </h3>

                  <p className="mt-2 min-h-10 text-sm leading-5 text-[#777368]">
                    {card.description}
                  </p>

                  <p className="mt-5 text-sm font-semibold text-[#8B704B]">
                    {card.label}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Orders */}
        <section className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-6 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F1E8D9]">
              <ShoppingBag size={23} className="text-[#8B704B]" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-[#292923]">Seller Orders</h3>
              <p className="mt-1 text-sm text-[#777368]">
                Manage customer orders and fulfillment.
              </p>
            </div>

            <Link href="/seller/orders">Manage Orders</Link>
          </div>
        </section>

        {/* Account Information */}
        <section className="rounded-2xl border border-white/60 bg-[#EAE7DF] p-6 shadow-[5px_5px_14px_#d8d5ce,-5px_-5px_14px_#ffffff]">
          <div className="flex items-center gap-3 border-b border-[#D8D4CA] pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1E8D9]">
              <UserRound size={21} className="text-[#8B704B]" />
            </div>

            <div>
              <h2 className="font-semibold text-[#292923]">
                Account Information
              </h2>
              <p className="text-xs text-[#918B7E]">
                Your seller account details
              </p>
            </div>
          </div>

          <div className="grid gap-5 pt-5 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#918B7E]">
                Full Name
              </p>
              <p className="mt-2 text-sm font-semibold text-[#292923]">
                {user.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#918B7E]">
                Email Address
              </p>
              <p className="mt-2 break-all text-sm font-semibold text-[#292923]">
                {user.email}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#918B7E]">
                Account Role
              </p>
              <span className="mt-2 inline-flex rounded-lg bg-[#F1E8D9] px-3 py-1 text-xs font-semibold text-[#8B704B]">
                {user.role}
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
