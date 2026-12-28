"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, ShoppingCart, UserRound, CheckCheck, Home, Compass, Heart, Package, Menu, X, Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { LogoutButton } from "@/components/auth/logout-button";
import { useCart } from "@/components/cart-provider";

type Props = { active: "home" | "explore" | "favorites" | "profile" | "cart"; showLogout?: boolean };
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
  const { itemCount } = useCart();
  const [authenticated, setAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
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
  const closePanels = () => { setNotificationsOpen(false); setMoreOpen(false); };

  return (
    <>
    <header className={`no-print sticky top-0 ${notificationsOpen ? "z-[60]" : "z-40"} border-b border-[#eee9e5] bg-white/95`}>
      <div className="mx-auto flex min-h-[62px] max-w-[1180px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:min-h-[68px] lg:px-8">
        <Link href="/" aria-label="Cravio home" onClick={closePanels} className="shrink-0 font-[family-name:var(--font-space-grotesk)] text-[25px] font-bold tracking-[-1.7px] sm:text-[27px]">cravio<span className="text-[#ff6b00]">.</span></Link>
        <nav aria-label="Customer navigation" className="hidden items-center gap-6 lg:flex">
          <Link href="/" className={navClass("home")} aria-current={active === "home" ? "page" : undefined}>Home</Link>
          <Link href="/explore" className={navClass("explore")} aria-current={active === "explore" ? "page" : undefined}>Explore</Link>
          <Link href="/favorites" className={navClass("favorites")} aria-current={active === "favorites" ? "page" : undefined}>Favourites</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {authenticated && <div className="relative">
            <button type="button" aria-label={`Notifications, ${unreadCount} unread`} aria-expanded={notificationsOpen} onClick={() => {setNotificationsOpen(v=>!v);setMoreOpen(false);void loadNotifications();}} className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#eee7e1] text-[#5f5750] hover:border-[#ffb17f]"><Bell size={18}/>{unreadCount>0&&<span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#ff6b00] px-1 text-[9px] font-bold text-white">{unreadCount>9?"9+":unreadCount}</span>}</button>
            {notificationsOpen && <>
              <button aria-label="Close notifications" className="fixed inset-0 z-40 cursor-default bg-black/20 lg:hidden" onClick={()=>setNotificationsOpen(false)}/>
              <section aria-label="Notifications panel" className="fixed inset-x-0 bottom-[68px] z-50 max-h-[min(70dvh,560px)] overflow-y-auto rounded-t-3xl border border-[#eee7e1] bg-white pb-5 shadow-2xl lg:absolute lg:inset-auto lg:right-0 lg:top-full lg:mt-2 lg:max-h-[480px] lg:w-[min(360px,calc(100vw-32px))] lg:rounded-2xl lg:pb-1">
                <div className="sticky top-0 flex items-center justify-between border-b border-[#f0ebe6] bg-white px-4 py-4"><div><p className="text-sm font-bold text-[#29231f]">Notifications</p><p className="mt-0.5 text-[10px] text-[#8d837b]">{unreadCount} unread</p></div><div className="flex items-center gap-3"><button type="button" onClick={markAllNotificationsRead} disabled={!unreadCount} className="inline-flex items-center gap-1 text-[11px] font-bold text-[#c65a0b] disabled:opacity-40"><CheckCheck size={13}/> Mark all read</button><button type="button" onClick={()=>setNotificationsOpen(false)} aria-label="Close notifications" className="grid h-8 w-8 place-items-center rounded-full bg-[#f7f3ef] lg:hidden"><X size={16}/></button></div></div>
                {notificationError&&<p role="status" className="px-4 py-3 text-xs text-red-600">{notificationError}</p>}
                {notifications.length===0?<p className="px-4 py-10 text-center text-xs text-[#8d837b]">No notifications yet.</p>:<ul className="divide-y divide-[#f2eeea]">{notifications.map(item=><li key={item.id}><div className={`flex items-start gap-3 px-4 py-4 ${item.read_at?"opacity-70":"bg-[#fffaf6]"}`}><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#ff6b00]" style={{opacity:item.read_at?0:1}}/><div className="min-w-0 flex-1"><p className="text-xs font-bold text-[#29231f]">{item.title}</p><p className="mt-1 text-xs leading-5 text-[#756b63]">{item.body}</p><p className="mt-1 text-[10px] text-[#a19891]">{new Date(item.created_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</p><div className="mt-2 flex items-center gap-3">{item.order_id&&<Link href={`/orders/${item.order_id}`} onClick={()=>void markNotificationRead(item)} className="text-[11px] font-bold text-[#c65a0b]">View order</Link>}{!item.read_at&&<button type="button" onClick={()=>void markNotificationRead(item)} className="text-[11px] font-semibold text-[#817971]">Mark read</button>}</div></div></div></li>)}</ul>}
              </section>
            </>}
          </div>}
          <Link href="/cart" aria-label="Cart" className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#eee7e1] text-[#5f5750] hover:border-[#ffb17f] lg:w-auto lg:gap-2 lg:px-3"><ShoppingCart size={18}/>{itemCount > 0 && <span aria-label={`${itemCount} items in cart`} className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#ff6b00] px-1 text-[9px] font-bold text-white">{itemCount > 99 ? "99+" : itemCount}</span>}<span className="hidden text-xs font-bold lg:inline">Cart</span></Link>
          {showLogout&&ready&&authenticated&&<div className="hidden lg:block"><LogoutButton/></div>}
          {ready&&authenticated?<Link href="/profile" aria-label="Your profile" className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff1e7] text-[#b4510b] hover:bg-[#ffe6d5] sm:w-auto sm:gap-2 sm:px-3"><UserRound size={18}/><span className="hidden text-xs font-bold sm:inline">Profile</span></Link>:ready?<><Link href="/login?redirectTo=%2F" aria-label="Log in" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#eee7e1] text-[#5f5750] lg:hidden"><UserRound size={18}/></Link><Link href="/login?redirectTo=%2F" className="hidden rounded-xl border border-[#eee7e1] px-3 py-2 text-xs font-bold text-[#5f5750] lg:inline-flex">Log in</Link><Link href="/signup" className="hidden rounded-xl bg-[#ff6b00] px-3 py-2 text-xs font-bold text-white lg:inline-flex">Sign up</Link></>:<span aria-label="Checking account" className="h-9 w-16 animate-pulse rounded-xl bg-[#f5f0ec]"/>}
          <div className="relative lg:hidden"><button type="button" aria-label="More navigation" aria-expanded={moreOpen} onClick={()=>{setMoreOpen(v=>!v);setNotificationsOpen(false);}} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#eee7e1] text-[#5f5750]"><Menu size={19}/></button>{moreOpen&&<div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-2xl border border-[#eee7e1] bg-white p-2 shadow-xl"><Link href="/orders" onClick={closePanels} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#5f5750] hover:bg-[#fff5ee]"><Package size={17}/> My orders</Link><Link href="/settings" onClick={closePanels} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#5f5750] hover:bg-[#fff5ee]"><Settings size={17}/> Settings</Link>{showLogout&&<div className="border-t border-[#f0ebe6] px-2 pt-2"><LogoutButton/></div>}</div>}</div>
        </div>
      </div>

    </header>
      <nav aria-label="Customer primary navigation" className="customer-floating-nav fixed inset-x-0 bottom-0 z-40 mx-auto grid w-[min(92%,420px)] grid-cols-3 items-center rounded-[22px] border border-[#eee5de] bg-white/95 px-2 py-2 shadow-[0_8px_32px_#3922111c] backdrop-blur lg:hidden" style={{ bottom: "calc(12px + env(safe-area-inset-bottom))" }}>
        {[{href:"/",label:"Home",icon:Home,key:"home"},{href:"/explore",label:"Explore",icon:Compass,key:"explore"},{href:"/favorites",label:"Favourites",icon:Heart,key:"favorites"}].map(({href,label,icon:Icon,key})=><Link key={key} href={href} onClick={closePanels} aria-current={active===key?"page":undefined} className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl text-[10px] font-semibold transition-colors ${active===key?"bg-[#fff1e7] text-[#ff6b00]":"text-[#81776f]"}`}><Icon size={20} strokeWidth={active===key?2.5:2}/><span>{label}</span></Link>)}
      </nav>
    </>
  );
}
