import Link from "next/link";
import { ArrowRight, MapPin, ShoppingBag, ShieldCheck, PackageCheck, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "Getting Started | Cravio",
  description: "A step-by-step guide to ordering campus food with Cravio.",
};

const steps = [
  {
    icon: MapPin,
    title: "Find food on your campus",
    body: "Open Explore to browse campus vendors and the meals they list. Check each vendor's availability and pickup information before choosing.",
    tip: "Start with a vendor that is accepting orders.",
  },
  {
    icon: ShoppingBag,
    title: "Choose your meals",
    body: "Open one vendor's menu, select your meals and options, then add them to your cart. Each checkout is for one vendor, so keep items from the same vendor together.",
    tip: "Review quantities, options and preparation notes before checkout.",
  },
  {
    icon: ShieldCheck,
    title: "Verify your account",
    body: "Choose Student or Staff during signup and submit the matching campus identification details and document. You can browse while verification is pending, but checkout requires approval.",
    tip: "Check your verification status from your Profile and follow any resubmission instructions.",
  },
  {
    icon: PackageCheck,
    title: "Place your order",
    body: "Review your order and pickup details, then choose a payment method shown at checkout. If Cash on Pickup is available, pay the vendor when you collect. Only use online payment when it is enabled in checkout.",
    tip: "Keep your order page handy so you can follow status updates.",
  },
  {
    icon: CheckCircle2,
    title: "Collect your meal",
    body: "Follow the order status and pickup instructions. Collect from the stated pickup point and show the vendor the order confirmation requested in the app.",
    tip: "Your order history and updates are available from your account.",
  },
];

export default function GettingStartedPage() {
  return (
    <main className="min-h-screen bg-[#fffdfb] px-5 py-12 text-[#1f1f1f]">
      <article className="mx-auto max-w-3xl">
        <Link href="/explore" className="inline-flex items-center gap-2 text-xs font-bold text-[#b27a53]">← Back to Explore</Link>
        <p className="mt-8 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">CUSTOMER GUIDE</p>
        <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-tight">Getting started with Cravio</h1>
        <p className="mt-3 text-sm leading-7 text-[#817971]">Everything you need to find a vendor, place an order, verify your account and collect your meal.</p>
        <div className="mt-8 space-y-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <section key={step.title} className="flex gap-4 rounded-2xl border border-[#eee9e5] bg-white p-5 sm:p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#fff1e7] text-[#ff6b00]"><Icon size={20}/></span>
                <div>
                  <p className="text-[10px] font-extrabold tracking-[1.4px] text-[#b27a53]">STEP {index + 1}</p>
                  <h2 className="mt-1 font-bold">{step.title}</h2>
                  <p className="mt-2 text-sm leading-7 text-[#716961]">{step.body}</p>
                  <p className="mt-3 rounded-xl bg-[#f5fcf2] p-3 text-xs leading-6 text-[#486e4c]"><strong>Good to know:</strong> {step.tip}</p>
                </div>
              </section>
            );
          })}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/explore" className="inline-flex items-center gap-2 rounded-xl bg-[#ff6b00] px-5 py-3 text-xs font-bold text-white">Go to Explore <ArrowRight size={15}/></Link>
          <Link href="/profile" className="inline-flex items-center gap-2 rounded-xl border border-[#eee5df] px-5 py-3 text-xs font-bold text-[#6f665e]">View my account</Link>
        </div>
      </article>
    </main>
  );
}
