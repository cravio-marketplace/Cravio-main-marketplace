import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#fffdfb] px-5 text-center text-[#1f1f1f]">
      <section className="max-w-md">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#fff1e7] text-[#ff6b00]"><SearchX size={28}/></span>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[1.7px] text-[#b27a53]">404 · Page not found</p>
        <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold">We can't find that page.</h1>
        <p className="mt-3 text-sm leading-7 text-[#817971]">The link may be outdated or the page may have moved. Head back to Cravio or browse the campus menu.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex items-center gap-2 rounded-xl bg-[#ff6b00] px-5 py-3 text-xs font-bold text-white"><ArrowLeft size={14}/> Back home</Link>
          <Link href="/explore" className="rounded-xl border border-[#eee5df] px-5 py-3 text-xs font-bold">Explore meals</Link>
        </div>
      </section>
    </main>
  );
}
