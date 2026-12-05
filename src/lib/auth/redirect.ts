import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export async function redirectAuthenticatedUser() {
  const user = await getCurrentUser();

  if (!user) return;

  switch (user.role) {
    case "CUSTOMER":
      redirect("/account");

    case "SELLER":
      redirect("/seller/dashboard");

    case "ADMIN":
      redirect("/admin/dashboard");
  }
}