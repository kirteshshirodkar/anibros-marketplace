import SellerLoginForm from "@/components/auth/SellerLoginForm";
import { redirectAuthenticatedUser } from "@/lib/auth/redirect";
export default async function SellerLoginPage() {
  await redirectAuthenticatedUser();
  return <SellerLoginForm />;
}
