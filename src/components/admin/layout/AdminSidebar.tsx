
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShieldCheck,
  Home,
  ShoppingBag,
  ChartNoAxesCombined,
  BrainCircuit,
} from "lucide-react";

const navigation = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
  },
  {
    label: "Sellers",
    href: "/admin/sellers",
    icon: Store,
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    label: "AI Usage",
    href: "/admin/ai-usage",
    icon: BrainCircuit,
  },
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#403F37] bg-[#292923] lg:flex">
      <div className="flex h-16 items-center gap-3 border-b border-[#403F37] px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B704B] text-white">
          <ShieldCheck size={20} />
        </div>

        <div>
          <h1 className="text-base font-bold text-[#F3F0E8]">
            Admin Panel
          </h1>
          <p className="text-xs text-[#B7B1A4]">
            Store Management
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#918B7E]">
          Workspace
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#8B704B] text-white shadow-sm"
                  : "text-[#D0CBBF] hover:bg-[#3A3932] hover:text-white"
              }`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#403F37] p-4">
        <p className="text-xs text-[#918B7E]">
          Administration workspace
        </p>
      </div>
    </aside>
  );
}
