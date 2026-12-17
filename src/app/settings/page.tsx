"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, ShieldCheck, FileText, CircleHelp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [accountType, setAccountType] = useState<"student" | "staff">("student");
  const [initialName, setInitialName] = useState("");
  const [email, setEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [studentStatus, setStudentStatus] = useState("loading");
  const [staffStatus, setStaffStatus] = useState("loading");
  const [verificationError, setVerificationError] = useState("");
  const [busy, setBusy] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [emailError, setEmailError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        router.replace("/login");
        return;
      }
      if (!active) return;

      const accountName = String(user.user_metadata?.full_name || user.user_metadata?.name || "");
      setAccountType(user.user_metadata?.account_type === "staff" ? "staff" : "student");
      setName(accountName);
      setInitialName(accountName);
      setEmail(user.email || "");
      setNewEmail(user.email || "");

      const [student, staff] = await Promise.all([
        supabase.from("student_verifications").select("status").eq("user_id", user.id).maybeSingle(),
        supabase.from("staff_verifications").select("status").eq("user_id", user.id).maybeSingle(),
      ]);
      if (!active) return;

      if (student.error || staff.error) {
        setVerificationError("Verification status could not be loaded. Please try again later.");
      }
      setStudentStatus(student.data?.status || "not submitted");
      setStaffStatus(staff.data?.status || "not submitted");
    }
    void load();
    return () => { active = false; };
  }, [router]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setProfileError("Enter a name with at least 2 characters.");
      return;
    }
    setBusy(true);
    setMessage("");
    setProfileError("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ data: { full_name: trimmedName } });
      if (error) throw error;
      setName(trimmedName);
      setInitialName(trimmedName);
      setMessage("Your account name has been updated.");
    } catch (e) {
      setProfileError(e instanceof Error ? e.message : "Unable to update your account.");
    } finally {
      setBusy(false);
    }
  }

  async function requestEmailChange() {
    const trimmedEmail = newEmail.trim();
    if (!trimmedEmail || trimmedEmail.toLowerCase() === email.toLowerCase()) return;
    setEmailBusy(true);
    setEmailMessage("");
    setEmailError("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ email: trimmedEmail });
      if (error) throw error;
      setEmailMessage("A confirmation link has been sent to the new email address. Your email changes after you confirm it.");
    } catch (e) {
      setEmailError(e instanceof Error ? e.message : "Unable to request an email change.");
    } finally {
      setEmailBusy(false);
    }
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
            <input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={e => setName(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-3 text-sm font-normal outline-none focus:border-[#ff6b00]"/>
          </label>
          <label className="mt-4 block text-xs font-bold">Current email address
            <input disabled value={email} autoComplete="email" className="mt-2 h-12 w-full cursor-not-allowed rounded-xl border border-[#eee9e5] bg-[#f8f6f4] px-3 text-sm font-normal text-[#8d837b]"/>
          </label>
          <label className="mt-4 block text-xs font-bold">New email address
            <input type="email" autoComplete="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-3 text-sm font-normal outline-none focus:border-[#ff6b00]"/>
          </label>
          <button type="button" disabled={emailBusy || !newEmail.trim() || newEmail.trim().toLowerCase() === email.toLowerCase()} onClick={requestEmailChange} className="mt-3 rounded-xl border border-[#eae4de] px-4 py-3 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50">{emailBusy ? "Sending..." : "Send email change confirmation"}</button>
          {emailMessage && <p role="status" className="mt-3 text-xs text-[#397b40]">{emailMessage}</p>}
          {emailError && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">{emailError}</p>}
          {message && <p role="status" className="mt-4 rounded-lg bg-[#eaf8e7] p-3 text-xs text-[#397b40]">{message}</p>}
          {profileError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{profileError}</p>}
          <button disabled={busy || name.trim() === initialName} className="mt-5 rounded-xl bg-[#ff6b00] px-5 py-3 text-xs font-bold text-white hover:bg-[#e85f00] disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Saving..." : "Save changes"}</button>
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
          {verificationError && <p role="alert" className="mt-3 text-xs text-amber-700">{verificationError}</p>}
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
