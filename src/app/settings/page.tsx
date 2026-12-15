"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, ShieldCheck, FileText, CircleHelp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [studentStatus, setStudentStatus] = useState("not submitted");
  const [staffStatus, setStaffStatus] = useState("not submitted");
  const [busy, setBusy] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace("/login"); return; }
      if (!active) return;
      setName(String(user.user_metadata?.full_name || user.user_metadata?.name || ""));
      setEmail(user.email || "");
      setNewEmail(user.email || "");
      const [student, staff] = await Promise.all([
        supabase.from("student_verifications").select("status").eq("user_id", user.id).maybeSingle(),
        supabase.from("staff_verifications").select("status").eq("user_id", user.id).maybeSingle()
      ]);
      if (!active) return;
      if (student.data?.status) setStudentStatus(student.data.status);
      if (staff.data?.status) setStaffStatus(staff.data.status);
    }
    void load();
    return () => { active = false; };
  }, [router]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage(""); setError("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ data: { full_name: name.trim() } });
      if (error) throw error;
      setMessage("Your account name has been updated.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update your account.");
    } finally { setBusy(false); }
  }

  async function requestEmailChange() {
    setEmailBusy(true); setEmailMessage(""); setError("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
      if (error) throw error;
      setEmailMessage("A confirmation link has been sent to the new email address. Your email changes after you confirm it.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to request an email change.");
    } finally { setEmailBusy(false); }
  }

  return (
    <main className="min-h-screen bg-[#fffdfb] px-5 py-10 text-[#1f1f1f]">
      <div className="mx-auto max-w-2xl">
        <Link href="/profile" className="inline-flex items-center gap-2 text-xs font-bold text-[#8b8179]"><ArrowLeft size={14}/> Back to profile</Link>
        <p className="mt-7 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">ACCOUNT PREFERENCES</p>
        <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-[-2px]">Settings<span className="text-[#ff6b00]">.</span></h1>
        <p className="mt-2 text-sm text-[#898078]">Keep your account details up to date.</p>

        <form onSubmit={save} className="mt-8 rounded-2xl border border-[#eee9e5] bg-white p-5 sm:p-7">
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold">Personal information</h2>
          <label className="mt-5 block text-xs font-bold">Full name
            <input required minLength={2} value={name} onChange={e => setName(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-3 text-sm font-normal outline-none focus:border-[#ff6b00]"/>
          </label>
          <label className="mt-4 block text-xs font-bold">Current email address
            <input disabled value={email} className="mt-2 h-12 w-full cursor-not-allowed rounded-xl border border-[#eee9e5] bg-[#f8f6f4] px-3 text-sm font-normal text-[#8d837b]"/>
          </label>
          <label className="mt-4 block text-xs font-bold">New email address
            <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-3 text-sm font-normal outline-none focus:border-[#ff6b00]"/>
          </label>
          <button type="button" disabled={emailBusy || !newEmail.trim() || newEmail.trim() === email} onClick={requestEmailChange} className="mt-3 rounded-xl border border-[#eae4de] px-4 py-3 text-xs font-bold disabled:opacity-50">{emailBusy ? "Sending..." : "Send email change confirmation"}</button>
          {emailMessage && <p role="status" className="mt-3 text-xs text-[#397b40]">{emailMessage}</p>}
          {message && <p role="status" className="mt-4 rounded-lg bg-[#eaf8e7] p-3 text-xs text-[#397b40]">{message}</p>}
          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          <button disabled={busy} className="mt-5 rounded-xl bg-[#ff6b00] px-5 py-3 text-xs font-bold text-white hover:bg-[#e85f00] disabled:opacity-60">{busy ? "Saving..." : "Save changes"}</button>
        </form>

        <section className="mt-4 rounded-2xl border border-[#eee9e5] bg-white p-5 sm:p-7">
          <div className="flex items-center gap-3"><LockKeyhole size={19} className="text-[#ff6b00]"/><div><h2 className="text-sm font-bold">Password and security</h2><p className="mt-1 text-xs text-[#938980]">Update your password using the secure reset flow.</p></div></div>
          <Link href="/forgot-password" className="mt-5 inline-flex rounded-xl border border-[#eae4de] px-4 py-3 text-xs font-bold hover:border-[#ffb17c]">Change password</Link>
        </section>

        <section className="mt-4 rounded-2xl border border-[#eee9e5] bg-white p-5 sm:p-7">
          <div className="flex items-center gap-3"><ShieldCheck size={19} className="text-[#ff6b00]"/><h2 className="text-sm font-bold">Identity verification</h2></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#f8f6f4] p-3"><p className="text-xs text-[#938980]">Student</p><p className="mt-1 text-sm font-bold capitalize">{studentStatus.replaceAll("_", " ")}</p><Link href="/verify-student" className="mt-3 inline-block text-xs font-bold text-[#e96000]">Manage student verification</Link></div>
            <div className="rounded-xl bg-[#f8f6f4] p-3"><p className="text-xs text-[#938980]">Staff</p><p className="mt-1 text-sm font-bold capitalize">{staffStatus.replaceAll("_", " ")}</p><Link href="/verify-staff" className="mt-3 inline-block text-xs font-bold text-[#e96000]">Manage staff verification</Link></div>
          </div>
        </section>

        <section className="mt-4 flex flex-wrap gap-5 rounded-2xl border border-[#eee9e5] bg-white p-5 text-xs font-bold">
          <Link href="/privacy" className="inline-flex items-center gap-2"><ShieldCheck size={15}/> Privacy</Link>
          <Link href="/terms" className="inline-flex items-center gap-2"><FileText size={15}/> Terms</Link>
          <Link href="/help" className="inline-flex items-center gap-2"><CircleHelp size={15}/> Help Centre</Link>
        </section>
      </div>
    </main>
  );
}
