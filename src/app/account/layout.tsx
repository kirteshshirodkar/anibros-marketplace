
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import AccountNavigation from "@/components/account/AccountNavigation";
import { UserRound, Home } from "lucide-react";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/customer/login");
  }

  if (user.role !== "CUSTOMER") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-[#F5F1E8]">
      <header className="border-b border-[#EAE3D7] bg-[#F5F1E8]">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#292923] text-[#F5F1E8]">
                  <UserRound className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#A7835B]">
                    Customer Account
                  </p>
                  <p className="mt-1 font-semibold text-[#292923]">
                    {user.name}
                  </p>
                  <p className="text-xs text-[#8C887F]">
                    {user.email}
                  </p>
                </div>
              </div>

              <Link
                href="/"
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#EAE3D7] px-4 py-2.5 text-sm font-medium text-[#292923] transition hover:bg-white"
              >
                <Home className="h-4 w-4" />
                Back to Store
              </Link>
            </div>

            <AccountNavigation />
          </div>
        </div>
      </header>

      {children}
    </div>
  );
}
