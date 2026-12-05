import CustomerLoginForm from "@/components/auth/CustomerLoginForm";
import { redirectAuthenticatedUser } from "@/lib/auth/redirect";

export default async function CustomerLoginPage() {
  await redirectAuthenticatedUser();

  return <CustomerLoginForm />;
}