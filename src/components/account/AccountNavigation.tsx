"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, MapPin } from "lucide-react";

const navigationItems = [
  {
    label: "Overview",
    href: "/account",
    icon: LayoutDashboard,
  },
  {
    label: "My Orders",
    href: "/account/orders",
    icon: Package,
  },
  {
    label: "My Addresses",
    href: "/account/addresses",
    icon: MapPin,
  },
];

export default function AccountNavigation() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2">
      {navigationItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/account"
            ? pathname === "/account"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
              isActive
                ? "bg-[#292923] text-[#F5F1E8] shadow-md"
                : "border border-[#EAE3D7] bg-[#F5F1E8] text-[#6F6B63] hover:bg-white"
            }`}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
