import AdminLoginForm from "@/components/auth/AdminLoginForm";
import { redirectAuthenticatedUser } from "@/lib/auth/redirect";
export default async function AdminLoginPage() {
  await redirectAuthenticatedUser();
  return <AdminLoginForm />;
}
