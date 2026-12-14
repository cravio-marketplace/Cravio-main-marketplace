import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import StaffVerificationsAdmin from "./staff-verifications-admin";
export default async function Page() {
  const admin = await requireAdmin();
  if (admin.role !== "super_admin") redirect("/admin");
  return <StaffVerificationsAdmin />;
}
import {redirect} from "next/navigation";import {requireAdmin} from "@/lib/admin-auth";import StaffVerificationsAdmin from "./staff-verifications-admin";export default async function Page(){const admin=await requireAdmin();if(admin.role!=="super_admin")redirect("/admin");return <StaffVerificationsAdmin/>;}
