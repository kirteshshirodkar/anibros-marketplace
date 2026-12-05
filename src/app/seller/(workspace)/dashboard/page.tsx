
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function SellerDashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/seller/login");
  }

  if (user.role !== "SELLER") {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-5xl rounded-xl bg-white p-8 shadow">
        <h1 className="text-3xl font-bold">
          Welcome, {user.name}!
        </h1>

        <p className="mt-2 text-gray-600">
          Welcome to your AniBros Seller Dashboard.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border p-5">
            <h2 className="font-semibold">My Store</h2>
            <p className="mt-2 text-gray-500">Manage your store.</p>
          </div>

          <div className="rounded-lg border p-5">
            <h2 className="font-semibold">Products</h2>
            <p className="mt-2 text-gray-500">Manage your products.</p>
          </div>

          <div className="rounded-lg border p-5">
            <h2 className="font-semibold">Orders</h2>
            <p className="mt-2 text-gray-500">View customer orders.</p>
          </div>
        </div>

        <div className="mt-8 border-t pt-5">
          <h2 className="text-xl font-semibold">Account Details</h2>
          <p className="mt-2">Name: {user.name}</p>
          <p>Email: {user.email}</p>
          <p>Role: {user.role}</p>
        </div>
      </div>
    </main>
  );
}
