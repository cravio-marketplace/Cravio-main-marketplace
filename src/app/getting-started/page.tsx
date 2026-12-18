import Link from "next/link";
import { Suspense } from "react";
import CustomerOnboarding from "@/components/customer-onboarding";

export const metadata = {
  title: "Getting Started | Cravio",
  description: "A step-by-step guide to ordering campus food with Cravio.",
};

export default function GettingStartedPage() {
  return (
    <main className="min-h-screen bg-[#fffdfb] px-5 py-12 text-[#1f1f1f]">
      <div className="mx-auto max-w-3xl">
        <Link href="/help" className="text-xs font-bold text-[#b27a53]">← Back to Help Centre</Link>
        <p className="mt-8 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">CUSTOMER ONBOARDING</p>
        <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-tight">Getting started with Cravio</h1>
        <p className="mt-3 text-sm leading-7 text-[#817971]">Walk through the basics of finding a vendor, ordering, verifying your account and collecting your meal.</p>
        <div className="mt-8 rounded-2xl border border-[#eee9e5] bg-white p-5">
          <Suspense fallback={null}><CustomerOnboarding alwaysOpen /></Suspense>
        </div>
      </div>
    </main>
  );
}
