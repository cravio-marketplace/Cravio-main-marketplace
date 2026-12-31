"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin-client";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    const supabase = createAdminClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError("Unable to sign in. Check your credentials.");
      setBusy(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase
      .from("admin_profiles")
      .select("role,status")
      .eq("user_id", user?.id || "")
      .maybeSingle();

    if (!profile || profile.status !== "active" || profile.role !== "super_admin") {
      // Reject this local admin session without revoking any other portal session.
      await supabase.auth.signOut({ scope: "local" });
      setError("This account is not authorised for Cravio super-admin access.");
      setBusy(false);
      return;
    }

    const { data: { session } } = await supabase.auth.getSession();
    await fetch(
      (process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com") + "/api/admin/profile",
      { headers: { Authorization: "Bearer " + session?.access_token } }
    );

    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#faf8f6] px-5">
      <div className="w-full max-w-md rounded-3xl border border-[#eee7e1] bg-white p-8 shadow-sm">
        <Link href="/" className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-[-2px]">
          cravio<span className="text-[#ff6b00]">.</span>
        </Link>
        <p className="mt-2 text-xs font-bold uppercase tracking-[1.7px] text-[#a17b5a]">ADMIN CONSOLE</p>
        <h1 className="mt-6 text-2xl font-bold">Sign in to Cravio</h1>
        <p className="mt-2 text-sm text-[#8a837c]">Use your authorized administrator account.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Email
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e8e1da] px-3 py-3 outline-none focus:border-[#ff6b00]" />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e8e1da] px-3 py-3 outline-none focus:border-[#ff6b00]" />
          </label>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-[#ff6b00] py-3 font-semibold text-white disabled:opacity-60">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-5 text-xs text-[#a19a93]">Admin access is restricted. Customer/vendor accounts cannot enter this console.</p>
      </div>
    </main>
  );
}
