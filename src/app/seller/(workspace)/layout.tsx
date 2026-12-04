import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/seller/login");
  }

  if (user.role !== "SELLER") {
    redirect("/");
  }

  return <>{children}</>;
}