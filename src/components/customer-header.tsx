"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingCart, UserRound } from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import { createClient } from "@/lib/supabase/client";

type CustomerHeaderProps = { active: "home" | "explore" | "favorites" | "profile"; showLogout?: boolean };

export default function CustomerHeader({ active, showLogout = false }: CustomerHeaderProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let alive = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      setAuthenticated(Boolean(session?.user));
      setReady(true);
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) setAuthenticated(false);
      else setAuthenticated(Boolean(data.session?.user));
      setReady(true);
    }).catch(() => {
      if (alive) {
        setAuthenticated(false);
        setReady(true);
      }
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  const navClass = (item: CustomerHeaderProps["active"]) =>
    `whitespace-nowrap text-sm font-semibold transition hover:text-[#ff6b00] ${active === item ? "text-[#ff6b00]" : "text-[#766e67]"}`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#eee9e5] bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-[68px] max-w-[1180px] items-center justify-between gap-4 px-5 py-3 md:px-8">
        <Link href="/" aria-label="Cravio home" className="shrink-0 font-[family-name:var(--font-space-grotesk)] text-[27px] font-bold tracking-[-1.7px]">
          cravio<span className="text-[#ff6b00]">.</span>
        </Link>
        <nav aria-label="Customer navigation" className="flex items-center gap-3 overflow-x-auto sm:gap-6">
          <Link href="/" className={navClass("home")} aria-current={active === "home" ? "page" : undefined}>Home</Link>
          <Link href="/explore" className={navClass("explore")} aria-current={active === "explore" ? "page" : undefined}>Explore</Link>
          <Link href="/favorites" className={navClass("favorites")} aria-current={active === "favorites" ? "page" : undefined}>Favorites</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/cart" aria-label="Cart" className="inline-flex items-center gap-2 rounded-xl border border-[#eee7e1] px-3 py-2 text-xs font-bold text-[#5f5750] hover:border-[#ffb17f] sm:px-4 sm:text-sm">
            <ShoppingCart size={15}/><span className="hidden sm:inline">Cart</span>
          </Link>
          {showLogout && ready && authenticated && <LogoutButton/>}
          {ready && authenticated ? (
            <Link href="/profile" aria-label="Your profile" className="inline-flex items-center gap-2 rounded-xl bg-[#fff1e7] px-3 py-2 text-xs font-bold text-[#b4510b] sm:px-4 sm:text-sm">
              <UserRound size={15}/><span>Profile</span>
            </Link>
          ) : ready ? (
            <>
              <Link href="/login?redirectTo=%2F" className="rounded-xl border border-[#eee7e1] px-3 py-2 text-xs font-bold text-[#5f5750] hover:border-[#ffb17f] sm:px-4 sm:text-sm">Log in</Link>
              <Link href="/signup" className="rounded-xl bg-[#ff6b00] px-3 py-2 text-xs font-bold text-white hover:bg-[#e85f00] sm:px-4 sm:text-sm">Sign up</Link>
            </>
          ) : (
            <span aria-label="Checking account" className="h-9 w-[76px] animate-pulse rounded-xl bg-[#f5f0ec]"/>
          )}
        </div>
      </div>
    </header>
  );
}
