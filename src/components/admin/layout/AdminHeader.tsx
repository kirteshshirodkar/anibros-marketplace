
"use client";

import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/admin/dashboard": "Dashboard",
  "/admin/customers": "Customer Management",
  "/admin/sellers": "Seller Management",
  "/admin/products": "Product Moderation",
};

interface AdminHeaderProps {
  userName: string;
}

export default function AdminHeader({
  userName,
}: AdminHeaderProps) {
  const pathname = usePathname();

  const title =
    pageTitles[pathname] ?? "Admin Workspace";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          {title}
        </h2>
        <p className="hidden text-xs text-gray-500 sm:block">
          Manage your marketplace
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-gray-900">
            {userName}
          </p>
          <p className="text-xs text-gray-500">Administrator</p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-900 text-white">
          <ShieldCheck size={18} />
        </div>
      </div>
    </header>
  );
}
