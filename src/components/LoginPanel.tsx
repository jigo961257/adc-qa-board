import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { isAdmin } from "@/lib/admin-auth";

export async function LoginPanel() {
  if (await isAdmin()) redirect("/admin");
  return <AdminLoginForm />;
}
