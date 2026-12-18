"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, MapPin, Package, ShieldCheck, ShoppingBag, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";

const steps: Array<{ title: string; icon: LucideIcon; body: string; tip: string }> = [
  {
    title: "Find food on your campus",
    icon: MapPin,
    body: "Open Explore to browse verified campus vendors and the meals they currently list. Check the vendor's availability and pickup information before choosing.",
    tip: "Start with Explore and choose a vendor that is accepting orders.",
  },
  {
    title: "Choose your meals",
    icon: ShoppingBag,
    body: "Open a vendor's menu, select the meals and options you want, and add them to your cart. Cravio uses one vendor per order, so items in one checkout must come from the same vendor.",
    tip: "Review quantities, item options and any preparation notes before checkout.",
  },
  {
    title: "Complete your account verification",
    icon: ShieldCheck,
    body: "Choose either Student or Staff during signup and submit the matching campus identification details and document. You can browse while verification is pending, but checkout requires approval.",
    tip: "Check your verification status in Profile or Settings. If rejected, follow the resubmission instructions.",
  },
  {
    title: "Place your order and pay",
    icon: Package,
    body: "Review your order and pickup details, then choose one of the payment methods actually displayed at checkout. If Cash on Pickup is offered, pay the vendor when you collect. Only use online payment when that option is enabled in checkout.",
    tip: "Keep your order page open to follow status updates. Never share your password or payment codes.",
  },
  {
    title: "Collect and review",
    icon: CheckCircle2,
    body: "Follow the order status and pickup instructions. Collect from the vendor's stated pickup point and show the requested order confirmation. After a completed purchase, use the review option if it is available.",
    tip: "Your order history is available from Profile → My orders.",
  },
];

export default function CustomerOnboarding({ alwaysOpen = false }: { alwaysOpen?: boolean }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(alwaysOpen);
  const [step, setStep] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    if (alwaysOpen) {
      setVisible(true);
      return;
    }
    const excluded = ["/login", "/signup", "/verify-student", "/verify-staff", "/getting-started", "/forgot-password", "/reset-password", "/admin"];
    if (excluded.some((path) => pathname === path || pathname.startsWith(path + "/"))) return;

    const supabase = createClient();
    let active = true;
    const check = async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!active || !user) return;
      setUserId(user.id);
      const key = `cravio_customer_tutorial_v1_${user.id}`;
      if (!window.localStorage.getItem(key)) setVisible(true);
    };
    void check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (!active) return;
      const user = session?.user;
      if (!user) {
        setVisible(false);
        setUserId(null);
        return;
      }
      setUserId(user.id);
      const key = `cravio_customer_tutorial_v1_${user.id}`;
      if (!window.localStorage.getItem(key)) setVisible(true);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [alwaysOpen, pathname]);

  const close = () => {
    if (userId) window.localStorage.setItem(`cravio_customer_tutorial_v1_${userId}`, "complete");
    setVisible(false);
  };

  if (!visible) return null;
  const current = steps[step];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-[#1f1f1f]/55 p-4" role="dialog" aria-modal="true" aria-labelledby="customer-guide-title">
      <section className="my-auto w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-[#fff3e9] px-6 py-6 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[1.8px] text-[#b27a53]">Cravio customer guide</p>
              <h2 id="customer-guide-title" className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-tight text-[#1f1f1f]">Your first order, made simple.</h2>
            </div>
            <button type="button" onClick={close} aria-label="Close guide" className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-[#6f665e]"><X size={17}/></button>
          </div>
          <div className="mt-5 flex gap-1.5">{steps.map((item, index) => <span key={item.title} className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-[#ff6b00]" : "bg-white"}`}/>)}</div>
          <p className="mt-2 text-xs font-semibold text-[#8a7665]">Step {step + 1} of {steps.length}</p>
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#fff1e7] text-[#ff6b00]"><Icon size={22}/></span>
            <div>
              <h3 className="text-lg font-bold text-[#1f1f1f]">{current.title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#716961]">{current.body}</p>
              <div className="mt-4 rounded-xl border border-[#dcefd8] bg-[#f5fcf2] p-4">
                <p className="text-xs font-bold text-[#397442]">Good to know</p>
                <p className="mt-1 text-sm leading-6 text-[#486e4c]">{current.tip}</p>
              </div>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0} className="inline-flex items-center gap-2 rounded-xl border border-[#eee5df] px-4 py-3 text-xs font-bold text-[#6f665e] disabled:opacity-40"><ArrowLeft size={14}/> Previous</button>
            <div className="flex flex-wrap gap-2">
              <Link href="/getting-started" onClick={close} className="inline-flex items-center gap-2 rounded-xl px-3 py-3 text-xs font-bold text-[#a45117]"><BookOpen size={14}/> Full guide</Link>
              {step < steps.length - 1 ? (
                <button type="button" onClick={() => setStep((value) => Math.min(steps.length - 1, value + 1))} className="inline-flex items-center gap-2 rounded-xl bg-[#ff6b00] px-5 py-3 text-xs font-bold text-white">Next <ArrowRight size={14}/></button>
              ) : (
                <button type="button" onClick={close} className="inline-flex items-center gap-2 rounded-xl bg-[#ff6b00] px-5 py-3 text-xs font-bold text-white"><CheckCircle2 size={14}/> Finish</button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
