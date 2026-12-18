import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Only the designated super-admin account may enter the admin console. */
export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile, error } = await supabase
    .from("admin_profiles")
    .select("role,status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !profile || profile.status !== "active" || profile.role !== "super_admin") {
    redirect("/admin/login");
  }
  return profile;
}
