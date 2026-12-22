"use client";

import Link from "next/link";
import BackButton from "@/components/back-button";
import CustomerHeader from "@/components/customer-header";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ShieldCheck, FileText, CircleHelp } from "lucide-react";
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
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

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
      const selectedType: "student" | "staff" = user.user_metadata?.account_type === "staff" ? "staff" : "student";
      setAccountType(selectedType);
      setName(accountName);
      setInitialName(accountName);
      setEmail(user.email || "");
      setNewEmail(user.email || "");

      const [student, staff] = await Promise.all([
        selectedType === "student" ? supabase.from("student_verifications").select("status").eq("user_id", user.id).maybeSingle() : Promise.resolve({ data: null, error: null }),
        selectedType === "staff" ? supabase.from("staff_verifications").select("status").eq("user_id", user.id).maybeSingle() : Promise.resolve({ data: null, error: null }),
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

  async function requestAccountDeletion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (deleteConfirmation !== "DELETE") {
      setDeleteError("Type DELETE exactly to confirm.");
      return;
    }
    if (!deletePassword) {
      setDeleteError("Enter your current password to continue.");
      return;
    }

    setDeleteBusy(true);
    setDeleteError("");
    try {
      const apiUrl = process.env.NEXT_PUBLIC_CRAVIO_API_URL?.replace(/\/+$/, "");
      if (!apiUrl) throw new Error("Account deletion is temporarily unavailable. Please contact Cravio support.");

      const supabase = createClient();
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.access_token) throw new Error("Your session has expired. Sign in again.");

      const response = await fetch(`${apiUrl}/api/customer/account/delete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ password: deletePassword, confirmation: deleteConfirmation }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Unable to delete your customer account.");

      await supabase.auth.signOut({ scope: "local" });
      router.replace(`/account-deleted?vendor=${result.vendor_access_preserved ? "preserved" : "removed"}`);
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Unable to delete your account. Please try again.");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <>
      <CustomerHeader active="profile"/>
      <main className="min-h-screen bg-[#fffdfb] px-5 py-10 pb-28 text-[#1f1f1f]">
      <div className="mx-auto max-w-2xl">
        <BackButton fallback="/profile">Back to profile</BackButton>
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
          <div className="mt-4 rounded-xl bg-[#f8f6f4] p-3"><p className="text-xs text-[#938980]">{accountType === "staff" ? "Staff verification" : "Student verification"}</p><p className="mt-1 text-sm font-bold capitalize">{(accountType === "staff" ? staffStatus : studentStatus).replaceAll("_", " ")}</p><Link href={accountType === "staff" ? "/verify-staff" : "/verify-student"} className="mt-3 inline-block text-xs font-bold text-[#e96000]">Manage {accountType} verification</Link></div>
          {verificationError && <p role="alert" className="mt-3 text-xs text-amber-700">{verificationError}</p>}
        </section>

        <section className="mt-4 flex flex-wrap gap-5 rounded-2xl border border-[#eee9e5] bg-white p-5 text-xs font-bold">
          <Link href="/privacy" className="inline-flex items-center gap-2"><ShieldCheck size={15}/> Privacy</Link>
          <Link href="/terms" className="inline-flex items-center gap-2"><FileText size={15}/> Terms</Link>
          <Link href="/help" className="inline-flex items-center gap-2"><CircleHelp size={15}/> Help Centre</Link>
        </section>

        <section className="mt-4 rounded-2xl border border-[#eee9e5] bg-white p-5 sm:p-7">
          <div className="flex items-center gap-3"><ShieldCheck size={19} className="text-[#ff6b00]"/><div><h2 className="text-sm font-bold">Privacy and data</h2><p className="mt-1 text-xs text-[#938980]">Review how Cravio uses and protects your information.</p></div></div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/privacy" className="rounded-xl border border-[#eae4de] px-4 py-3 text-xs font-bold hover:border-[#ffb17c]">Privacy policy</Link>
            <Link href="/terms" className="rounded-xl border border-[#eae4de] px-4 py-3 text-xs font-bold hover:border-[#ffb17c]">Terms of service</Link>
            <Link href="/help" className="rounded-xl border border-[#eae4de] px-4 py-3 text-xs font-bold hover:border-[#ffb17c]">Contact support</Link>
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-red-200 bg-white p-5 sm:p-7">
          <div><p className="text-[10px] font-extrabold tracking-[1.6px] text-red-600">DANGER ZONE</p><h2 className="mt-2 text-base font-bold text-[#1f1f1f]">Delete customer account</h2><p className="mt-2 text-xs leading-5 text-[#817971]">This permanently removes your customer profile, favourites and identity-verification records. Orders and payment records required for financial reconciliation may be retained with identifying customer details removed. Active orders or unresolved payments must be settled first.</p></div>
          <div className="mt-4 rounded-xl bg-[#fff8f5] p-4 text-xs leading-5 text-[#76584a]">If this login also belongs to an approved Cravio vendor, your vendor account and vendor login will remain. Only your customer account data will be removed. You will be signed out and can sign in again through the vendor portal.</div>
          <form onSubmit={requestAccountDeletion} className="mt-5 space-y-4">
            <label className="block text-xs font-bold">Current password
              <input type="password" required autoComplete="current-password" value={deletePassword} onChange={e=>setDeletePassword(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-3 text-sm font-normal outline-none focus:border-red-400"/>
            </label>
            <label className="block text-xs font-bold">Type DELETE to confirm
              <input required value={deleteConfirmation} onChange={e=>setDeleteConfirmation(e.target.value)} placeholder="DELETE" autoComplete="off" className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-3 text-sm font-normal outline-none focus:border-red-400"/>
            </label>
            {deleteError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{deleteError}</p>}
            <button type="submit" disabled={deleteBusy || deleteConfirmation !== "DELETE" || !deletePassword} className="rounded-xl bg-red-600 px-5 py-3 text-xs font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50">{deleteBusy ? "Deleting customer account..." : "Permanently delete customer account"}</button>
          </form>
        </section>
      </div>
      </main>
    </>
  );
}
