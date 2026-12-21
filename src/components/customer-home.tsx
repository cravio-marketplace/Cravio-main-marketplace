"use client";

import Link from "next/link";
import { ArrowRight, Compass, Heart, Package, UserRound } from "lucide-react";
import CustomerHeader from "@/components/customer-header";

export default function CustomerHome({ displayName }: { displayName: string }) {
  const firstName = displayName.trim().split(/\s+/)[0] || "there";
  const actions = [
    { href: "/explore", title: "Explore campus food", description: "Discover vendors, browse menus, and find your next meal.", icon: Compass, label: "Explore marketplace" },
    { href: "/favorites", title: "Your favourites", description: "Return to the vendors and meals you have saved.", icon: Heart, label: "View favourites" },
    { href: "/orders", title: "Your orders", description: "Check order history and follow pickup updates.", icon: Package, label: "Track orders" },
    { href: "/profile", title: "Your account", description: "Manage your profile and verification status.", icon: UserRound, label: "Open profile" },
  ];
  return (
    <main className="min-h-screen bg-[#fffdfb] text-[#1f1f1f]">
      <CustomerHeader active="home"/>
      <div className="mx-auto max-w-[1180px] px-5 pb-20 pt-10 md:px-8 md:pt-14">
        <section className="relative overflow-hidden rounded-[28px] bg-[#1f1f1f] px-6 py-10 text-white sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[38px] border-[#ff6b00]/25"/>
          <p className="text-[10px] font-extrabold tracking-[2px] text-[#ffd0ad]">YOUR CAMPUS FOOD SPACE</p>
          <h1 className="mt-3 max-w-2xl font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-[-2px] sm:text-5xl">Welcome back, {firstName}<span className="text-[#ff6b00]">.</span></h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-white/70">Your Cravio home is where you pick up where you left off. Find something good, revisit your favourites, or check an order.</p>
          <Link href="/explore" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#ff6b00] px-5 py-3.5 text-xs font-bold text-white transition hover:bg-[#e85f00]">Explore campus food <ArrowRight size={15}/></Link>
        </section>
        <section className="mt-10">
          <div className="mb-5"><p className="text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">YOUR SHORTCUTS</p><h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-[-.8px]">Where would you like to go?</h2></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {actions.map(({href,title,description,icon:Icon,label})=>(
              <Link key={href} href={href} className="group flex min-h-[156px] flex-col justify-between rounded-2xl border border-[#eee9e5] bg-white p-5 transition hover:-translate-y-1 hover:border-[#ffc49b] hover:shadow-[0_15px_35px_#3e25100b]">
                <div className="flex items-start justify-between gap-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff1e7] text-[#ff6b00]"><Icon size={20}/></span><ArrowRight size={17} className="text-[#a79d95] transition group-hover:translate-x-1 group-hover:text-[#ff6b00]"/></div>
                <div className="mt-5"><h3 className="text-base font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-[#8d837b]">{description}</p><span className="mt-3 inline-block text-[11px] font-bold text-[#ff6b00]">{label}</span></div>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <footer className="border-t border-[#eee9e5] py-7 text-center text-[11px] text-[#a19891]">© 2026 Cravio · Campus food, without the fuss.</footer>
    </main>
  );
}
