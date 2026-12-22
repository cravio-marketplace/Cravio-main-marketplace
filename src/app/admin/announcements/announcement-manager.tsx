"use client";

import { useState } from "react";
import { createAdminClient } from "@/lib/supabase/admin-client";
import { Megaphone, Send, Users, CheckCircle2 } from "lucide-react";

type Announcement = {
  id: string; title: string; body: string;
  audience: "all" | "customers" | "vendors";
  recipients_count: number; created_at: string; sent_at: string;
};
type Props = { initialAnnouncements: Announcement[]; apiBase: string; initialError?: string };
const audienceLabel = (value: Announcement["audience"]) =>
  value === "all" ? "Customers + vendors" : value === "customers" ? "Customers" : "Vendors";

export default function AnnouncementManager({ initialAnnouncements, apiBase, initialError = "" }: Props) {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<Announcement["audience"]>("all");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [success, setSuccess] = useState("");

  async function sendAnnouncement(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (audience === "all" && !window.confirm("Send this announcement to every customer and vendor?")) return;
    setBusy(true); setError(""); setSuccess("");
    try {
      const { data: { session } } = await createAdminClient().auth.getSession();
      if (!session) throw new Error("Your admin session has expired. Sign in again.");
      const response = await fetch(apiBase + "/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ title, body, audience }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Announcement could not be sent.");
      setAnnouncements((current) => [payload.announcement, ...current.filter((item) => item.id !== payload.announcement.id)]);
      setTitle(""); setBody("");
      setSuccess("Announcement sent to " + Number(payload.announcement?.recipients_count || 0).toLocaleString("en-NG") + " inboxes.");
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Announcement could not be sent.");
    } finally { setBusy(false); }
  }

  return <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,.9fr)]">
    <section className="rounded-2xl border border-[#eee7e1] bg-white p-5 shadow-sm md:p-6">
      <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#fff2e8] text-[#ff6b00]"><Megaphone size={19}/></span>
        <div><h2 className="font-semibold">Compose announcement</h2><p className="text-xs text-[#8a837c]">Delivered to in-app notification inboxes.</p></div></div>
      <form onSubmit={sendAnnouncement} className="mt-6 space-y-4">
        <label className="block text-xs font-bold text-[#514941]">Audience
          <select value={audience} onChange={(event) => setAudience(event.target.value as Announcement["audience"])} className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] bg-white px-3 text-sm font-medium outline-none focus:border-[#ff6b00]">
            <option value="all">All customers and vendors</option><option value="customers">Customers only</option><option value="vendors">Vendors only</option>
          </select>
        </label>
        <label className="block text-xs font-bold text-[#514941]">Announcement title
          <input required minLength={3} maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Scheduled Cravio maintenance" className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-3 text-sm font-normal outline-none focus:border-[#ff6b00]"/>
          <span className="mt-1 block text-right text-[10px] font-normal text-[#a19891]">{title.length}/120</span>
        </label>
        <label className="block text-xs font-bold text-[#514941]">Message
          <textarea required minLength={3} maxLength={2000} rows={5} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a clear message for the selected audience..." className="mt-2 w-full rounded-xl border border-[#eae4de] p-3 text-sm font-normal leading-6 outline-none focus:border-[#ff6b00]"/>
          <span className="mt-1 block text-right text-[10px] font-normal text-[#a19891]">{body.length}/2000</span>
        </label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        {success && <p role="status" className="flex items-center gap-2 rounded-xl bg-[#f0faef] p-3 text-xs font-semibold text-[#397b40]"><CheckCircle2 size={15}/>{success}</p>}
        <button disabled={busy || title.trim().length < 3 || body.trim().length < 3} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b00] px-5 text-sm font-bold text-white transition hover:bg-[#e85f00] disabled:cursor-not-allowed disabled:opacity-50">
          <Send size={15}/>{busy ? "Sending announcement..." : "Send announcement"}
        </button>
      </form>
    </section>
    <section className="rounded-2xl border border-[#eee7e1] bg-white p-5 shadow-sm md:p-6">
      <div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold">Recent announcements</h2><p className="mt-1 text-xs text-[#8a837c]">Latest 50 messages sent.</p></div><Megaphone size={18} className="text-[#ff6b00]"/></div>
      {announcements.length === 0 ? <div className="py-14 text-center"><Users size={24} className="mx-auto text-[#c6bcb3]"/><p className="mt-3 text-sm font-semibold text-[#6f665e]">No announcements yet</p><p className="mt-1 text-xs text-[#a19891]">Messages you send will appear here.</p></div> :
        <div className="mt-4 space-y-3">{announcements.map((item) => <article key={item.id} className="rounded-xl border border-[#f0ebe6] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className="rounded-full bg-[#fff2e8] px-2.5 py-1 text-[10px] font-bold text-[#ad571b]">{audienceLabel(item.audience)}</span><span className="text-[10px] text-[#a19891]">{new Date(item.sent_at || item.created_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</span></div>
          <h3 className="mt-3 text-sm font-bold">{item.title}</h3><p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-[#756b63]">{item.body}</p>
          <div className="mt-3 flex items-center gap-2 text-[10px] text-[#91877f]"><Users size={13}/>{Number(item.recipients_count || 0).toLocaleString("en-NG")} inboxes</div>
        </article>)}</div>}
    </section>
  </div>;
}
