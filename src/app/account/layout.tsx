import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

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

  return <>{children}</>;
}