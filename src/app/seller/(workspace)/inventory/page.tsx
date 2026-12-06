
import Link from "next/link";
import SellerInventory from "@/components/seller/inventory/SellerInventory";
import { ArrowLeft, Home, LayoutDashboard } from "lucide-react";

export default function SellerInventoryPage() {
  return (
    <main className="min-h-screen">
      {/* Page Navigation */}
      <nav className="border-b border-[#dedbd3] bg-[#F3F0E8] px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-[#292923] transition hover:text-[#B69A70]"
          >
            <Home size={18} />
            <span>AniBros</span>
          </Link>

          <div className="flex items-center gap-5">
            <Link
              href="/seller/dashboard"
              className="flex items-center gap-2 text-sm font-medium text-[#55534C] transition hover:text-[#B69A70]"
            >
              <LayoutDashboard size={17} />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/"
              className="flex items-center gap-2 text-sm font-medium text-[#55534C] transition hover:text-[#B69A70]"
            >
              <ArrowLeft size={17} />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </nav>

      <SellerInventory />
    </main>
  );
}
