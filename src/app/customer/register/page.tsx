import CustomerRegisterForm from "@/components/auth/CustomerRegisterForm";
import { redirectAuthenticatedUser } from "@/lib/auth/redirect";
export default async function CustomerRegisterPage() {
  await redirectAuthenticatedUser();
  return <CustomerRegisterForm />;
}
