"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, RefreshCw, XCircle } from "lucide-react";

const API = (process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/, "");
type Row = {
  user_id: string; full_name: string; campus: string; staff_number: string;
  department: string; job_title: string | null; document_path: string | null;
  status: "pending" | "approved" | "rejected"; rejection_reason: string | null; submitted_at: string;
};

export default function StaffVerificationsAdmin() {
  const [rows,setRows]=useState<Row[]>([]); const [filter,setFilter]=useState("pending");
  const [page,setPage]=useState(1); const [total,setTotal]=useState(0);
  const [loading,setLoading]=useState(true); const [busyId,setBusyId]=useState("");
  const [error,setError]=useState(""); const [message,setMessage]=useState("");
  const [documentUrl,setDocumentUrl]=useState<string|null>(null);

  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try{
      const {data:{session}}=await createClient().auth.getSession();
      if(!session)throw new Error("Your admin session has expired.");
      const response=await fetch(API+"/api/admin/staff-verifications?status="+filter+"&page="+page+"&limit=25",
        {headers:{Authorization:"Bearer "+session.access_token},cache:"no-store"});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(payload.error||"Unable to load staff verification submissions.");
      setRows((payload.data||[]) as Row[]);setTotal(Number(payload.total)||0);
    }catch(e){setError(e instanceof Error?e.message:"Unable to load staff verification submissions.");}
    finally{setLoading(false);}
  },[filter,page]);
  useEffect(()=>{void load();},[load]);

  async function request(path:string,method="GET",body?:unknown){
    const {data:{session}}=await createClient().auth.getSession();
    if(!session)throw new Error("Your admin session has expired.");
    const response=await fetch(API+path,{method,headers:{Authorization:"Bearer "+session.access_token,...(body?{"Content-Type":"application/json"}:{})},
      ...(body?{body:JSON.stringify(body)}:{}),cache:"no-store"});
    const payload=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(payload.error||"The request failed.");
    return payload;
  }
  async function openDocument(row:Row){
    setError("");
    if(!row.document_path){setError("This staff ID document has already been deleted.");return;}
    try{const p=await request("/api/admin/staff-verifications/"+row.user_id+"/document");if(!p.signed_url)throw new Error("Unable to open staff ID document.");setDocumentUrl(p.signed_url);}
    catch(e){setError(e instanceof Error?e.message:"Unable to open staff ID document.");}
  }
  async function review(row:Row,decision:"approved"|"rejected"){
    let reason:string|null=null;
    if(decision==="rejected"){reason=window.prompt("Enter a clear reason for rejecting this staff verification:")?.trim()||null;if(!reason||reason.length<3){setError("A rejection reason of at least 3 characters is required.");return;}}
    setBusyId(row.user_id);setError("");setMessage("");
    try{
      const p=await request("/api/admin/staff-verifications/"+row.user_id,"PATCH",{status:decision,rejection_reason:reason});
      setMessage((decision==="approved"?"Staff verification approved.":"Staff verification rejected.")+
        (p.document_cleanup_pending?" The ID file could not be deleted automatically. Use the cleanup action below.":" The uploaded ID file was deleted after review."));
      await load();
    }catch(e){setError(e instanceof Error?e.message:"Unable to update staff verification.");}
    finally{setBusyId("");}
  }
  async function deleteDocument(row:Row){
    if(!window.confirm("Permanently delete this retained staff ID file?"))return;
    setBusyId(row.user_id);setError("");setMessage("");
    try{await request("/api/admin/staff-verifications/"+row.user_id+"/document","DELETE");setMessage("Staff ID document permanently deleted.");await load();}
    catch(e){setError(e instanceof Error?e.message:"Unable to delete retained staff ID document.");}
    finally{setBusyId("");}
  }

  return <main className="min-h-screen bg-[#faf8f6] p-5 md:p-9">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">CUSTOMER TRUST</p><h1 className="mt-2 text-3xl font-bold">Staff verifications</h1><p className="mt-2 text-sm text-[#8a837c]">Review MIU staff details and official identity documents.</p></div><button onClick={load} className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm"><RefreshCw size={15}/> Refresh</button></div>

type Row = {
  user_id: string;
  full_name: string;
  campus: string;
  staff_id_number: string;
  department: string | null;
  document_path: string | null;
  status: "pending" | "approved" | "rejected";
  rejection_reason: string | null;
  submitted_at: string;
};

export default function StaffVerificationsAdmin() {
  const [rows, setRows] = useState<Row[]>([]);
  const [filter, setFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Your admin session has expired.");
      const response = await fetch(API + "/api/admin/staff-verifications?status=" + filter + "&page=" + page + "&limit=25", {
        headers: { Authorization: "Bearer " + session.access_token }, cache: "no-store"
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Unable to load staff verification submissions.");
      setRows((payload.data || []) as Row[]);
      setTotal(Number(payload.total) || 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load staff verification submissions.");
    } finally { setLoading(false); }
  }, [filter, page]);

  useEffect(() => { void load(); }, [load]);

  async function openDocument(row: Row) {
    setError("");
    if (!row.document_path) { setError("This staff ID document has already been deleted."); return; }
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setError("Your admin session has expired."); return; }
    const response = await fetch(API + "/api/admin/staff-verifications/" + row.user_id + "/document", {
      headers: { Authorization: "Bearer " + session.access_token }, cache: "no-store"
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.signed_url) { setError(payload.error || "Unable to open staff ID document."); return; }
    setDocumentUrl(payload.signed_url);
  }

  async function review(row: Row, decision: "approved" | "rejected") {
    let reason: string | null = null;
    if (decision === "rejected") {
      reason = window.prompt("Enter a clear reason for rejecting this staff verification:")?.trim() || null;
      if (!reason || reason.length < 3) { setError("A rejection reason of at least 3 characters is required."); return; }
    }
    setBusyId(row.user_id); setError(""); setMessage("");
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Your admin session has expired.");
      const response = await fetch(API + "/api/admin/staff-verifications/" + row.user_id, {
        method: "PATCH",
        headers: { Authorization: "Bearer " + session.access_token, "Content-Type": "application/json" },
        body: JSON.stringify({ status: decision, rejection_reason: reason })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Unable to update verification status.");
      setMessage((decision === "approved" ? "Staff verification approved." : "Staff verification rejected.") + (payload.document_cleanup_pending ? " The ID file could not be deleted automatically. Use the cleanup action below." : " The uploaded ID file was deleted after review."));
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update verification status.");
    } finally { setBusyId(""); }
  }

  async function deleteRetainedDocument(row: Row) {
    if (!window.confirm("Permanently delete this retained staff ID file?")) return;
    setBusyId(row.user_id); setError(""); setMessage("");
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Your admin session has expired.");
      const response = await fetch(API + "/api/admin/staff-verifications/" + row.user_id + "/document", {
        method: "DELETE", headers: { Authorization: "Bearer " + session.access_token }
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Unable to delete retained staff ID document.");
      setMessage("Staff ID document permanently deleted.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to delete retained staff ID document.");
    } finally { setBusyId(""); }
  }

  return <main className="min-h-screen bg-[#faf8f6] p-5 md:p-9">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">CUSTOMER TRUST</p><h1 className="mt-2 text-3xl font-bold">Staff verifications</h1><p className="mt-2 text-sm text-[#8a837c]">Review MIU staff details and identity documents.</p></div><button onClick={load} className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm"><RefreshCw size={15}/> Refresh</button></div>
    <div className="mt-6 flex gap-2">{["pending","approved","rejected"].map(s=><button key={s} onClick={()=>{setFilter(s);setPage(1)}} className={filter===s?"rounded-xl bg-[#ff6b00] px-4 py-2 text-xs font-bold text-white":"rounded-xl border bg-white px-4 py-2 text-xs font-bold capitalize text-[#766d65]"}>{s}</button>)}</div>
    {error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {message&&<p role="status" className="mt-4 rounded-xl bg-[#eff9ed] p-3 text-sm text-[#397b40]">{message}</p>}
    <div className="mt-5 space-y-3">{loading?Array.from({length:3},(_,i)=><div key={i} className="h-36 animate-pulse rounded-2xl bg-white"/>):rows.length===0?<div className="rounded-2xl border bg-white p-12 text-center text-sm text-[#8a837c]">No {filter} staff verifications.</div>:rows.map(row=><article key={row.user_id} className="rounded-2xl border border-[#eee7e1] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold">{row.full_name}</h2><p className="mt-1 text-xs text-[#8a837c]">{row.campus}</p><p className="mt-2 text-sm font-semibold">Staff number: {row.staff_number}</p><p className="mt-1 text-xs text-[#6f665e]">Department: {row.department}{row.job_title?" · "+row.job_title:""}</p><p className="mt-1 break-all text-[11px] text-[#a19891]">Account ID: {row.user_id}</p><p className="mt-1 text-[11px] text-[#a19891]">Submitted {new Date(row.submitted_at).toLocaleString()}</p></div><span className="rounded-full bg-[#fff4e9] px-3 py-1 text-[10px] font-bold capitalize text-[#b45b12]">{row.status}</span></div>
      <div className="mt-4 flex flex-wrap gap-2">{row.document_path&&<button onClick={()=>openDocument(row)} className="inline-flex items-center gap-2 rounded-xl border border-[#eae4de] px-3 py-2 text-xs font-bold"><ExternalLink size={14}/> Open private staff ID</button>}{row.document_path&&row.status!=="pending"&&<button disabled={busyId===row.user_id} onClick={()=>deleteDocument(row)} className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50">Delete retained ID</button>}{filter==="pending"&&<><button disabled={busyId===row.user_id} onClick={()=>review(row,"approved")} className="inline-flex items-center gap-2 rounded-xl bg-[#eaf7e7] px-3 py-2 text-xs font-bold text-[#397b40] disabled:opacity-50"><CheckCircle2 size={14}/> Approve</button><button disabled={busyId===row.user_id} onClick={()=>review(row,"rejected")} className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50"><XCircle size={14}/> Reject</button></>}</div>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold">{row.full_name}</h2><p className="mt-1 text-xs text-[#8a837c]">{row.campus}</p><p className="mt-2 text-sm font-semibold">Staff ID number: {row.staff_id_number}</p>{row.department&&<p className="mt-1 text-xs text-[#8a837c]">Department: {row.department}</p> }<p className="mt-1 break-all text-[11px] text-[#a19891]">Account ID: {row.user_id}</p><p className="mt-1 text-[11px] text-[#a19891]">Submitted {new Date(row.submitted_at).toLocaleString()}</p></div><span className="rounded-full bg-[#fff4e9] px-3 py-1 text-[10px] font-bold capitalize text-[#b45b12]">{row.status}</span></div>
      <div className="mt-4 flex flex-wrap gap-2">{row.document_path&&<button onClick={()=>openDocument(row)} className="inline-flex items-center gap-2 rounded-xl border border-[#eae4de] px-3 py-2 text-xs font-bold"><ExternalLink size={14}/> Open private ID document</button>}{row.document_path&&row.status!=="pending"&&<button disabled={busyId===row.user_id} onClick={()=>deleteRetainedDocument(row)} className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50">Delete retained ID</button>}{filter==="pending"&&<><button disabled={busyId===row.user_id} onClick={()=>review(row,"approved")} className="inline-flex items-center gap-2 rounded-xl bg-[#eaf7e7] px-3 py-2 text-xs font-bold text-[#397b40] disabled:opacity-50"><CheckCircle2 size={14}/> Approve</button><button disabled={busyId===row.user_id} onClick={()=>review(row,"rejected")} className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50"><XCircle size={14}/> Reject</button></>}</div>
      {row.rejection_reason&&<p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">Rejection reason: {row.rejection_reason}</p>}
    </article>)}</div>
    <div className="mt-4 flex items-center justify-between text-xs text-[#8a837c]"><span>{total===0?"0 submissions":`Showing ${(page-1)*25+1}–${Math.min(page*25,total)} of ${total}`}</span><div className="flex gap-2"><button disabled={page<=1||loading} onClick={()=>setPage(p=>p-1)} className="rounded-lg border bg-white p-2 disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={16}/></button><button disabled={page*25>=total||loading} onClick={()=>setPage(p=>p+1)} className="rounded-lg border bg-white p-2 disabled:opacity-40" aria-label="Next page"><ChevronRight size={16}/></button></div></div>
    {documentUrl&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6"><section className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b p-4"><h2 className="text-sm font-bold">Private staff ID document</h2><button onClick={()=>setDocumentUrl(null)} className="rounded-lg border px-3 py-2 text-xs font-bold">Close</button></div><iframe src={documentUrl} title="Staff ID document preview" className="min-h-0 flex-1 bg-[#f5f3f1]"/></section></div>}
  </main>;
}
