
"use client";

import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/admin/dashboard": "Dashboard",
  "/admin/customers": "Customer Management",
  "/admin/sellers": "Seller Management",
  "/admin/products": "Product Moderation",
  "/admin/orders": "Order Management",
  "/admin/analytics": "Marketplace Analytics",
  "/admin/ai-usage": "AI Usage Dashboard",
};

interface AdminHeaderProps {
  userName: string;
}

export default function AdminHeader({
  userName,
}: AdminHeaderProps) {
  const pathname = usePathname();

  const title = pageTitles[pathname] ?? "Admin Workspace";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#D8D4CA] bg-[#F3F0E8]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div>
        <h2 className="text-lg font-semibold text-[#292923]">
          {title}
        </h2>

        <p className="hidden text-xs text-[#777368] sm:block">
          Manage your marketplace
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-[#292923]">
            {userName}
          </p>
          <p className="text-xs text-[#777368]">
            Administrator
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#8B704B] text-white">
          <ShieldCheck size={18} />
        </div>
      </div>
    </header>
  );
}
