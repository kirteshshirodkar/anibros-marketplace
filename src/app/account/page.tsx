import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/customer/login");
  }

  if (user.role !== "CUSTOMER") {
    redirect("/");
  }

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">
        Welcome, {user.name}!
      </h1>
      <p>{user.email}</p>
    </main>
  );
}