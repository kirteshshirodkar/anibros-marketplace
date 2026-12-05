
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  Menu,
  X,
  ShoppingBag,
  UserRound,
  Store,
  ShieldCheck,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    try {
      await logout();
      setMobileMenuOpen(false);
      router.replace("/");
      router.refresh();
    } catch {
      alert("Unable to logout. Please try again.");
    }
  }

  const dashboardLink =
    user?.role === "CUSTOMER"
      ? { href: "/account", label: "My Account", icon: UserRound }
      : user?.role === "SELLER"
        ? {
            href: "/seller/dashboard",
            label: "Seller Dashboard",
            icon: Store,
          }
        : user?.role === "ADMIN"
          ? {
              href: "/admin/dashboard",
              label: "Admin Dashboard",
              icon: ShieldCheck,
            }
          : null;

  const navLinkClass =
    "text-sm font-medium text-[#66645D] transition-colors duration-200 hover:text-[#A88757]";

  return (
    <header className="sticky top-0 z-50 border-b border-white/70 bg-[#F1F0EB]/90 shadow-[0_4px_18px_rgba(41,41,35,0.05)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F0EB] text-[#A88757] shadow-[4px_4px_9px_#d4d3ce,-4px_-4px_9px_#ffffff] transition-transform duration-200 group-hover:scale-105">
            <ShoppingBag size={20} strokeWidth={1.8} />
          </div>

          <span className="text-2xl font-bold tracking-tight text-[#292923]">
            AniBros<span className="text-[#A88757]">.</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <Link href="/" className={navLinkClass}>
            Home
          </Link>

          <Link href="/products" className={navLinkClass}>
            Products
          </Link>

          {!loading && user?.role === "CUSTOMER" && (
            <Link
              href="/cart"
              className="flex items-center gap-2 text-sm font-medium text-[#66645D] transition-colors hover:text-[#A88757]"
            >
              <ShoppingBag size={17} />
              Cart
            </Link>
          )}

          {loading ? (
            <span className="text-sm text-[#aaa89f]">Loading...</span>
          ) : user ? (
            <>
              {dashboardLink && (
                <Link
                  href={dashboardLink.href}
                  className="flex items-center gap-2 text-sm font-medium text-[#66645D] transition-colors hover:text-[#A88757]"
                >
                  <dashboardLink.icon size={17} />
                  {dashboardLink.label}
                </Link>
              )}

              <div className="flex items-center gap-3 border-l border-[#deddd6] pl-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F0EB] text-[#A88757] shadow-[3px_3px_7px_#d4d3ce,-3px_-3px_7px_#ffffff]">
                  <UserRound size={17} />
                </div>

                <span className="max-w-[130px] truncate text-sm font-semibold text-[#45443E]">
                  {user.name}
                </span>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-xl bg-[#F1F0EB] px-4 py-2.5 text-sm font-medium text-[#66645D] shadow-[4px_4px_9px_#d4d3ce,-4px_-4px_9px_#ffffff] transition-all hover:text-red-600 active:scale-95"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-5">
              <Link
                href="/customer/login"
                className="text-sm font-semibold text-[#66645D] transition-colors hover:text-[#A88757]"
              >
                Login
              </Link>

              <Link
                href="/customer/register"
                className="rounded-xl bg-[#292923] px-6 py-3 text-sm font-semibold text-white shadow-[4px_4px_9px_#d0cfc9,-4px_-4px_9px_#ffffff] transition-all hover:bg-[#3a3931] active:scale-95"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F0EB] text-[#45443E] shadow-[4px_4px_9px_#d4d3ce,-4px_-4px_9px_#ffffff] transition-all active:scale-95 md:hidden"
        >
          {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-[#deddd6] bg-[#F1F0EB] px-5 py-5 shadow-[0_8px_15px_rgba(41,41,35,0.05)] md:hidden">
          <div className="flex flex-col gap-4">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              Home
            </Link>

            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              Products
            </Link>

            {!loading && user?.role === "CUSTOMER" && (
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 text-sm font-medium text-[#66645D] hover:text-[#A88757]"
              >
                <ShoppingBag size={17} />
                Cart
              </Link>
            )}

            {loading ? (
              <span className="text-sm text-[#aaa89f]">Loading...</span>
            ) : user ? (
              <>
                {dashboardLink && (
                  <Link
                    href={dashboardLink.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm font-medium text-[#66645D] hover:text-[#A88757]"
                  >
                    <LayoutDashboard size={17} />
                    {dashboardLink.label}
                  </Link>
                )}

                <div className="border-t border-[#deddd6] pt-4">
                  <p className="mb-3 text-sm font-semibold text-[#292923]">
                    {user.name}
                  </p>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#292923] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3a3931]"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-3 border-t border-[#deddd6] pt-4">
                <Link
                  href="/customer/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl py-2 text-center text-sm font-semibold text-[#66645D] hover:text-[#A88757]"
                >
                  Login
                </Link>

                <Link
                  href="/customer/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-[#292923] py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#3a3931]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
