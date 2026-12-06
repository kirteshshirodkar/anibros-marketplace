
import Link from "next/link";
import {
  Home,
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingCart,
} from "lucide-react";

import SellerOrders from "@/components/seller/orders/SellerOrders";

const navigation = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Dashboard",
    href: "/seller/workspace/dashboard",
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
    icon: Warehouse,
  },
  {
    label: "Orders",
    href: "/seller/workspace/orders",
    icon: ShoppingCart,
  },
];

export default function SellerOrdersPage() {
  return (
    <div className="min-h-screen bg-[#F3F0E8]">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#DEDAD0] bg-[#F3F0E8]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/seller/workspace/dashboard"
            className="text-xl font-bold tracking-tight text-[#292923]"
          >
            AniBros
            <span className="ml-2 text-sm font-medium text-[#B69A70]">
              Seller
            </span>
          </Link>

          <nav className="flex items-center gap-1 overflow-x-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/seller/workspace/orders";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#292923] text-white"
                      : "text-[#77756D] hover:bg-[#EAE7DF] hover:text-[#292923]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <SellerOrders />
      </main>
    </div>
  );
}
