"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, ShoppingCart, UserRound, CheckCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { LogoutButton } from "@/components/auth/logout-button";

type Props = { active: "home" | "explore" | "favorites" | "profile"; showLogout?: boolean };
type NotificationItem = {
  id: string;
  event_type: string;
  order_id: number | null;
  title: string;
  body: string;
  created_at: string;
  read_at: string | null;
};

export default function CustomerHeader({ active, showLogout = false }: Props) {
  const [authenticated, setAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  async function loadNotifications() {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const api = (process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/, "");
      const response = await fetch(api + "/api/customer/notifications", {
        headers: { Authorization: "Bearer " + session.access_token },
        cache: "no-store",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Unable to load notifications.");
      setNotifications((payload.notifications || []).slice(0, 30));
      setUnreadCount(Number(payload.unread_count || 0));
      setNotificationError("");
    } catch (error) {
      setNotificationError(error instanceof Error ? error.message : "Unable to load notifications.");
    }
  }

  useEffect(() => {
    const supabase = createClient();
    let alive = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (!alive) return;
      setAuthenticated(Boolean(session?.user));
      setReady(true);
    });
    void supabase.auth.getSession().then((result: { data: { session: Session | null }; error: unknown }) => {
      if (!alive) return;
      setAuthenticated(!result.error && Boolean(result.data.session?.user));
      setReady(true);
    }).catch(() => {
      if (alive) { setAuthenticated(false); setReady(true); }
    });
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!authenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    void loadNotifications();
    const refresh = window.setInterval(() => { void loadNotifications(); }, 30000);
    return () => window.clearInterval(refresh);
  }, [authenticated]);

  async function markNotificationRead(item: NotificationItem) {
    if (!item.read_at) {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;
        const api = (process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/, "");
        const response = await fetch(api + "/api/customer/notifications/" + encodeURIComponent(item.id) + "/read", {
          method: "PATCH",
          headers: { Authorization: "Bearer " + session.access_token },
        });
        if (!response.ok) throw new Error("Unable to update notification.");
        setNotifications((current) => current.map((n) => n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n));
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (error) {
        setNotificationError(error instanceof Error ? error.message : "Unable to update notification.");
      }
    }
    setNotificationsOpen(false);
  }

  async function markAllNotificationsRead() {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const api = (process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/, "");
      const response = await fetch(api + "/api/customer/notifications/read-all", {
        method: "PATCH",
        headers: { Authorization: "Bearer " + session.access_token },
      });
      if (!response.ok) throw new Error("Unable to update notifications.");
      const readAt = new Date().toISOString();
      setNotifications((current) => current.map((n) => ({ ...n, read_at: n.read_at || readAt })));
      setUnreadCount(0);
    } catch (error) {
      setNotificationError(error instanceof Error ? error.message : "Unable to update notifications.");
    }
  }

  const navClass = (item: Props["active"]) =>
    `whitespace-nowrap text-sm font-semibold transition hover:text-[#ff6b00] ${active === item ? "text-[#ff6b00]" : "text-[#766e67]"}`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#eee9e5] bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-[68px] max-w-[1180px] items-center justify-between gap-4 px-5 py-3 md:px-8">
        <Link href="/" aria-label="Cravio home" className="shrink-0 font-[family-name:var(--font-space-grotesk)] text-[27px] font-bold tracking-[-1.7px]">cravio<span className="text-[#ff6b00]">.</span></Link>
        <nav aria-label="Customer navigation" className="flex items-center gap-3 overflow-x-auto sm:gap-6">
          <Link href="/" className={navClass("home")} aria-current={active === "home" ? "page" : undefined}>Home</Link>
          <Link href="/explore" className={navClass("explore")} aria-current={active === "explore" ? "page" : undefined}>Explore</Link>
          <Link href="/favorites" className={navClass("favorites")} aria-current={active === "favorites" ? "page" : undefined}>Favorites</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          {authenticated && <div className="relative">
            <button type="button" aria-label={`Notifications, ${unreadCount} unread`} aria-expanded={notificationsOpen}
              onClick={() => { setNotificationsOpen((value) => !value); void loadNotifications(); }}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#eee7e1] text-[#5f5750] hover:border-[#ffb17f]">
              <Bell size={16}/>
              {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#ff6b00] px-1 text-[9px] font-bold text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
            </button>
            {notificationsOpen && <div className="absolute right-0 z-50 mt-2 max-h-[420px] w-[min(340px,calc(100vw-32px))] overflow-y-auto rounded-2xl border border-[#eee7e1] bg-white py-1 shadow-xl">
              <div className="flex items-center justify-between border-b border-[#f0ebe6] px-4 py-3">
                <p className="text-sm font-bold text-[#29231f]">Notifications</p>
                <button type="button" onClick={markAllNotificationsRead} disabled={!unreadCount} className="inline-flex items-center gap-1 text-[11px] font-bold text-[#c65a0b] disabled:opacity-40"><CheckCheck size={13}/> Mark all read</button>
              </div>
              {notificationError && <p role="status" className="px-4 py-3 text-xs text-red-600">{notificationError}</p>}
              {notifications.length === 0 ? <p className="px-4 py-8 text-center text-xs text-[#8d837b]">No notifications yet.</p> :
                <ul className="divide-y divide-[#f2eeea]">{notifications.map((item) => <li key={item.id}>
                  <div className={`flex items-start gap-3 px-4 py-3 ${item.read_at ? "opacity-70" : "bg-[#fffaf6]"}`}>
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#ff6b00]" style={{ opacity: item.read_at ? 0 : 1 }}/>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#29231f]">{item.title}</p>
                      <p className="mt-1 text-xs leading-5 text-[#756b63]">{item.body}</p>
                      <p className="mt-1 text-[10px] text-[#a19891]">{new Date(item.created_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}</p>
                      <div className="mt-2 flex items-center gap-3">
                        {item.order_id && <Link href={`/orders/${item.order_id}`} onClick={() => void markNotificationRead(item)} className="text-[11px] font-bold text-[#c65a0b]">View order</Link>}
                        {!item.read_at && <button type="button" onClick={() => void markNotificationRead(item)} className="text-[11px] font-semibold text-[#817971]">Mark read</button>}
                      </div>
                    </div>
                  </div>
                </li>)}</ul>}
            </div>}
          </div>}
          <Link href="/cart" aria-label="Cart" className="inline-flex items-center gap-2 rounded-xl border border-[#eee7e1] px-3 py-2 text-xs font-bold text-[#5f5750] hover:border-[#ffb17f] sm:px-4 sm:text-sm"><ShoppingCart size={15}/><span className="hidden sm:inline">Cart</span></Link>
          {showLogout && ready && authenticated && <LogoutButton/>}
          {ready && authenticated ? (
            <Link href="/profile" aria-label="Your profile" className="inline-flex items-center gap-2 rounded-xl bg-[#fff1e7] px-3 py-2 text-xs font-bold text-[#b4510b] sm:px-4 sm:text-sm"><UserRound size={15}/><span>Profile</span></Link>
          ) : ready ? (
            <><Link href="/login?redirectTo=%2F" className="rounded-xl border border-[#eee7e1] px-3 py-2 text-xs font-bold text-[#5f5750] hover:border-[#ffb17f] sm:px-4 sm:text-sm">Log in</Link><Link href="/signup" className="rounded-xl bg-[#ff6b00] px-3 py-2 text-xs font-bold text-white hover:bg-[#e85f00] sm:px-4 sm:text-sm">Sign up</Link></>
          ) : <span aria-label="Checking account" className="h-9 w-[76px] animate-pulse rounded-xl bg-[#f5f0ec]"/>}
        </div>
      </div>
    </header>
  );
}
