"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock3, FileUp, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "staff-id-documents";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

type Verification = {
  user_id: string; full_name: string; campus: string; staff_number: string;
  department: string; job_title: string | null; document_path: string | null;
  status: "pending" | "approved" | "rejected"; rejection_reason: string | null; submitted_at: string;
  user_id: string;
  full_name: string;
  campus: string;
  staff_id_number: string;
  department?: string | null;
  document_path: string | null;
  status: "pending" | "approved" | "rejected";
  rejection_reason: string | null;
  submitted_at: string;
};

export default function VerifyStaffPage() {
  const router = useRouter();
  const [redirectTo, setRedirectTo] = useState("/profile");
  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [staffNumber, setStaffNumber] = useState("");
  const [department, setDepartment] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [staffId, setStaffId] = useState("");
  const [department, setDepartment] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [record, setRecord] = useState<Verification | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setRedirectTo(new URLSearchParams(window.location.search).get("redirect") || "/profile");
      try {
        const supabase = createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) { router.replace("/login?redirect=/verify-staff"); return; }
        if (!active) return;
        setUserId(user.id);
        setName(String(user.user_metadata?.full_name || user.user_metadata?.name || ""));
        const { data, error: queryError } = await supabase.from("staff_verifications")
          .select("user_id,full_name,campus,staff_number,department,job_title,document_path,status,rejection_reason,submitted_at")
          .select("user_id,full_name,campus,staff_id_number,document_path,status,rejection_reason,submitted_at")
          .eq("user_id", user.id).maybeSingle();
        if (queryError) throw queryError;
        if (active && data) {
          setRecord(data as Verification);
          setName(data.full_name || String(user.user_metadata?.full_name || ""));
          setStaffNumber(data.staff_number || "");
          setDepartment(data.department || "");
          setJobTitle(data.job_title || "");
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Unable to load your staff verification status.");
          setStaffId(data.staff_id_number || "");
          setDepartment(data.department || "");
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Unable to load your verification status.");
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [router]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId || saving) return;
    setError(""); setMessage("");
    if (name.trim().length < 2) { setError("Enter your full name."); return; }
    if (staffNumber.trim().length < 2) { setError("Enter your official MIU staff ID or staff number."); return; }
    if (department.trim().length < 2) { setError("Enter your department or unit."); return; }
    if (!file) { setError("Upload your official staff ID document."); return; }
    if (!consent) { setError("Please consent to Cravio reviewing your staff ID for verification."); return; }
    if (staffId.trim().length < 3) { setError("Enter a valid MIU staff ID number."); return; }
    if (!file) { setError("Upload your staff ID card."); return; }
    if (!consent) { setError("Please confirm that you consent to Cravio reviewing your staff ID for verification."); return; }
    if (!ALLOWED_TYPES.includes(file.type)) { setError("Upload a JPG, PNG, WebP or PDF file."); return; }
    if (file.size > MAX_BYTES) { setError("Your staff ID file must be 5 MB or smaller."); return; }

    setSaving(true);
    const supabase = createClient();
    let uploadedPath = "";
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user || user.id !== userId) throw new Error("Your session expired. Sign in again.");
      const extension = file.type === "application/pdf" ? "pdf" : file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      uploadedPath = user.id + "/" + crypto.randomUUID() + "." + extension;
      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(uploadedPath, file, {
        contentType: file.type, cacheControl: "0", upsert: false
      });
      if (uploadError) throw uploadError;

      const { error: metadataError } = await supabase.auth.updateUser({ data: { full_name: name.trim() } });
      if (metadataError) throw metadataError;

      const payload = {
        user_id: user.id, full_name: name.trim(), campus: "Mewar International University",
        staff_number: staffNumber.trim(), department: department.trim(),
        job_title: jobTitle.trim() || null, document_path: uploadedPath,
        status: "pending" as const, rejection_reason: null, reviewed_by: null,
        reviewed_at: null, submitted_at: new Date().toISOString()
      };
      if (record?.status === "rejected" && record.document_path) {
        const removed = await supabase.storage.from(BUCKET).remove([record.document_path]);
        if (removed.error) throw removed.error;
      const { error: metadataError } = await supabase.auth.updateUser({ data: { full_name: name.trim(), account_type: "staff" } });
      if (metadataError) throw metadataError;

      const payload = {
        user_id: user.id,
        full_name: name.trim(),
        campus: "Mewar International University",
        staff_id_number: staffId.trim(),
        department: department.trim() || null,
        document_path: uploadedPath,
        status: "pending" as const,
        rejection_reason: null,
        reviewed_by: null,
        reviewed_at: null,
        submitted_at: new Date().toISOString()
      };
      if (record?.status === "rejected" && record.document_path) {
        const { error: oldFileError } = await supabase.storage.from(BUCKET).remove([record.document_path]);
        if (oldFileError) throw oldFileError;
      }
      const result = record?.status === "rejected"
        ? await supabase.from("staff_verifications").update(payload).eq("user_id", user.id).eq("status", "rejected").select().single()
        : await supabase.from("staff_verifications").insert(payload).select().single();
      if (result.error) throw result.error;
      setRecord(result.data as Verification);
      setFile(null);
      setMessage("Your staff details have been submitted. Checkout remains locked until a Super Admin approves your staff status.");
    } catch (e) {
      if (uploadedPath) await supabase.storage.from(BUCKET).remove([uploadedPath]);
      const raw = e instanceof Error ? e.message : "Unable to submit your staff verification.";
      setError(/staff_verifications_staff_number_unique|duplicate key/i.test(raw)
        ? "This staff number is already linked to another account. Contact Cravio support if you believe this is an error."
      setMessage("Your staff details have been submitted. Your account remains unverified until an administrator approves them.");
    } catch (e) {
      if (uploadedPath) await supabase.storage.from(BUCKET).remove([uploadedPath]);
      const raw = e instanceof Error ? e.message : "Unable to submit your verification.";
      setError(/staff_verifications_staff_id_unique|duplicate key/i.test(raw)
        ? "This staff ID number is already linked to another account. Contact Cravio support if you believe this is an error."
        : raw);
    } finally { setSaving(false); }
  }

  const approved = record?.status === "approved";
  const pending = record?.status === "pending";
  const safeRedirect = redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/profile";
  return <main className="min-h-screen bg-[#fffdfb] px-5 py-10 text-[#1f1f1f]">
    <div className="mx-auto max-w-2xl">
      <Link href="/profile" className="inline-flex items-center gap-2 text-xs font-bold text-[#8b8179]"><ArrowLeft size={14}/> Back to profile</Link>
      <div className="mt-8 flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-[#fff0e5] text-[#ff6b00]"><ShieldCheck size={23}/></span><div><p className="text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">MIU STAFF CHECK</p><h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-[-1.5px]">Staff verification</h1></div></div>
      <p className="mt-3 text-sm leading-6 text-[#817971]">You can browse Cravio while unverified. To place orders, submit your official MIU staff number, department and staff ID for review. This is separate from student verification.</p>
      {loading ? <div className="mt-7 h-40 animate-pulse rounded-2xl bg-[#f3eee9]"/> : <>
        {approved && <section className="mt-7 rounded-2xl border border-[#cde8c8] bg-[#f1faef] p-5"><div className="flex items-center gap-2 font-bold text-[#397b40]"><CheckCircle2 size={19}/> Staff verified</div><p className="mt-2 text-sm text-[#56745a]">Your MIU staff status has been approved. You can now place orders.</p><Link href={safeRedirect} className="mt-4 inline-flex rounded-xl bg-[#ff6b00] px-4 py-3 text-xs font-bold text-white">Continue</Link></section>}
        {pending && <section className="mt-7 rounded-2xl border border-[#f0d9b9] bg-[#fff9ef] p-5"><div className="flex items-center gap-2 font-bold text-[#9a641e]"><Clock3 size={18}/> Verification pending</div><p className="mt-2 text-sm text-[#806b50]">Your details were submitted on {new Date(record.submitted_at).toLocaleDateString()}. You can browse Cravio, but checkout stays unavailable until approval.</p><p className="mt-2 text-xs text-[#806b50]">Staff number: {record.staff_number} · {record.department}</p></section>}
      <p className="mt-3 text-sm leading-6 text-[#817971]">You can use Cravio while your account is unverified. To place orders, submit your MIU staff ID number and staff ID for review.</p>
      {loading ? <div className="mt-7 h-40 animate-pulse rounded-2xl bg-[#f3eee9]"/> : <>
        {approved && <section className="mt-7 rounded-2xl border border-[#cde8c8] bg-[#f1faef] p-5"><div className="flex items-center gap-2 font-bold text-[#397b40]"><CheckCircle2 size={19}/> Staff verified</div><p className="mt-2 text-sm text-[#56745a]">Your MIU staff status has been approved. You can now place orders.</p><Link href={safeRedirect} className="mt-4 inline-flex rounded-xl bg-[#ff6b00] px-4 py-3 text-xs font-bold text-white">Continue</Link></section>}
        {pending && <section className="mt-7 rounded-2xl border border-[#f0d9b9] bg-[#fff9ef] p-5"><div className="flex items-center gap-2 font-bold text-[#9a641e]"><Clock3 size={18}/> Verification pending</div><p className="mt-2 text-sm text-[#806b50]">Your details were submitted on {new Date(record.submitted_at).toLocaleDateString()}. You can browse Cravio, but checkout stays unavailable until approval.</p><p className="mt-2 text-xs text-[#806b50]">Staff ID number: {record.staff_id_number}</p>{message&&<p role="status" className="mt-3 text-xs font-semibold text-[#397b40]">{message}</p>}</section>}
        {!approved && !pending && <form onSubmit={submit} className="mt-7 rounded-2xl border border-[#eee9e5] bg-white p-5 sm:p-7">
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold">{record?.status === "rejected" ? "Resubmit your details" : "Complete your staff profile"}</h2>
          {record?.status === "rejected" && <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">Your previous submission was rejected: {record.rejection_reason || "Please check your details and resubmit."}</p>}
          <label className="mt-5 block text-xs font-bold">Full name<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} autoComplete="name" className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
          <label className="mt-4 block text-xs font-bold">MIU staff ID / staff number<input required minLength={2} maxLength={50} value={staffNumber} onChange={e=>setStaffNumber(e.target.value)} placeholder="Enter your official staff number" className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
          <label className="mt-4 block text-xs font-bold">Department or unit<input required minLength={2} maxLength={100} value={department} onChange={e=>setDepartment(e.target.value)} placeholder="e.g. Student Affairs" className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
          <label className="mt-4 block text-xs font-bold">Job title <span className="font-normal text-[#938980]">(optional)</span><input maxLength={100} value={jobTitle} onChange={e=>setJobTitle(e.target.value)} placeholder="e.g. Lecturer" className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
          <label className="mt-4 block text-xs font-bold">Official staff ID document <span className="font-normal text-[#938980]">(JPG, PNG, WebP or PDF, max 5 MB)</span><span className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#e4d8cf] bg-[#fffdfb] p-4"><FileUp size={20} className="text-[#ff6b00]"/><span className="min-w-0 flex-1 text-xs font-medium text-[#817971]">{file ? file.name : "Choose a clear image or PDF of your MIU staff ID"}</span><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>setFile(e.target.files?.[0]||null)} className="sr-only"/></span></label>
          <p className="mt-4 text-[11px] leading-5 text-[#8d837b]">Your document is stored privately and can only be accessed by you and authorised Cravio Super Admins. It is deleted after an admin decision; Cravio retains your staff number, department and verification outcome. Upload only the ID document needed for this check.</p>
          <label className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#6f665e]"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#ff6b00]"/>I consent to Cravio securely storing and reviewing this staff ID document to verify my MIU employment status.</label>
          <label className="mt-4 block text-xs font-bold">MIU staff ID number<input required minLength={3} maxLength={40} value={staffId} onChange={e=>setStaffId(e.target.value)} placeholder="Enter your staff ID number" className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
          <label className="mt-4 block text-xs font-bold">Department (optional)<input maxLength={100} value={department} onChange={e=>setDepartment(e.target.value)} placeholder="e.g. Student Affairs" className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
          <label className="mt-4 block text-xs font-bold">Staff ID card <span className="font-normal text-[#938980]">(JPG, PNG, WebP or PDF, max 5 MB)</span><span className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#e4d8cf] bg-[#fffdfb] p-4"><FileUp size={20} className="text-[#ff6b00]"/><span className="min-w-0 flex-1 text-xs font-medium text-[#817971]">{file ? file.name : "Choose a clear image or PDF of your MIU staff ID"}</span><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>setFile(e.target.files?.[0]||null)} className="sr-only"/></span></label>
          <p className="mt-4 text-[11px] leading-5 text-[#8d837b]">Your ID is stored in a private bucket and can only be accessed by you and authorised Cravio Super Admins. The uploaded file is deleted after an admin makes a decision; Cravio retains your staff ID number and verification outcome. Upload only the staff ID document needed for this check.</p>
          <label className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#6f665e]"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#ff6b00]"/>I consent to Cravio securely storing and reviewing this staff ID document to verify my MIU staff status.</label>
          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          {message && <p role="status" className="mt-4 rounded-lg bg-[#eff9ed] p-3 text-xs text-[#397b40]">{message}</p>}
          <button disabled={saving} className="mt-5 w-full rounded-xl bg-[#ff6b00] px-5 py-3.5 text-sm font-bold text-white disabled:opacity-60">{saving ? "Submitting for review…" : record?.status === "rejected" ? "Resubmit for verification" : "Submit for verification"}</button>
        </form>}
      </>}
      <p className="mt-5 text-[11px] leading-5 text-[#a19891]">Submitting false or altered information may result in verification rejection or account restrictions.</p>
    </div>
  </main>;
}
