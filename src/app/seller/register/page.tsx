import SellerRegisterForm from "@/components/auth/SellerRegisterForm";
import { redirectAuthenticatedUser } from "@/lib/auth/redirect";
export default async function SellerRegisterPage() {
  await redirectAuthenticatedUser();
  return <SellerRegisterForm />;
}
