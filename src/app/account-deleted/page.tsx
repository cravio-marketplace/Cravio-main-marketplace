import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";

export default async function AccountDeletedPage({
  searchParams,
}: {
  searchParams: Promise<{ vendor?: string }>;
}) {
  const params = await searchParams;
  const vendorPreserved = params.vendor === "preserved";

  return (
    <main className="grid min-h-screen place-items-center bg-[#fffdfb] px-5 py-12 text-[#1f1f1f]">
      <section className="w-full max-w-lg rounded-3xl border border-[#eee9e5] bg-white p-7 text-center shadow-sm sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#eff9ed] text-[#397b40]">
          <CheckCircle2 size={28}/>
        </span>
        <p className="mt-6 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">CRAVIO ACCOUNT</p>
        <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-[-1.5px]">Account deletion complete.</h1>
        <p className="mt-3 text-sm leading-6 text-[#817971]">
          {vendorPreserved
            ? "Your customer profile and customer data have been deleted. Your Cravio vendor account and vendor access have been preserved."
            : "Your Cravio account has been deleted. Financial and order records required for reconciliation may remain in anonymised form."}
        </p>
        {vendorPreserved && (
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#f8f6f4] p-4 text-left">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#ff6b00]"/>
            <p className="text-xs leading-5 text-[#6f665e]">To continue managing your business, sign in again through the Cravio vendor portal using the same login details.</p>
          </div>
        )}
        <Link href="/login" className="mt-7 inline-flex rounded-xl bg-[#ff6b00] px-5 py-3 text-xs font-bold text-white">Return to Cravio</Link>
      </section>
    </main>
  );
}
