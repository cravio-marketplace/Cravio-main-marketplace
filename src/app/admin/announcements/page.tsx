import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createAdminServerClient } from "@/lib/supabase/admin-server";
import AnnouncementManager from "./announcement-manager";

const apiBase = (process.env.CRAVIO_API_URL || process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/, "");

export default async function AdminAnnouncementsPage() {
  await connection();
  const supabase = await createAdminServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase.from("admin_profiles")
    .select("role,status").eq("user_id", user.id).maybeSingle();
  if (!profile || profile.status !== "active" || profile.role !== "super_admin") redirect("/admin/login");

  const { data: { session } } = await supabase.auth.getSession();
  let announcements = [];
  let loadError = "";
  try {
    const response = await fetch(apiBase + "/api/admin/announcements", {
      headers: { Authorization: "Bearer " + session?.access_token }, cache: "no-store",
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "Unable to load announcements.");
    announcements = payload.announcements || [];
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unable to load announcements.";
  }

  return <main className="min-h-screen bg-[#faf8f6] px-5 py-8 text-[#1f1f1f] md:px-9">
    <div className="mx-auto max-w-[1100px]">
      <p className="text-xs font-bold uppercase tracking-[1.7px] text-[#b17b56]">Marketplace communication</p>
      <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-[-1.5px]">Announcements</h1>
      <p className="mt-2 max-w-2xl text-sm text-[#8a837c]">Send important updates to customers, vendors, or everyone. Messages appear in their existing Cravio notification inbox.</p>
      <AnnouncementManager initialAnnouncements={announcements} apiBase={apiBase} initialError={loadError} />
    </div>
  </main>;
}
