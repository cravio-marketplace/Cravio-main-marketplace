"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Utensils } from "lucide-react";
import { createClient, setRememberPreference } from "@/lib/supabase/client";
import { safeInternalRedirect } from "@/lib/safe-redirect";

export default function LoginPage() {
  const router = useRouter();
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [show,setShow]=useState(false);
  const [rememberMe,setRememberMe]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(""); const [resending,setResending]=useState(false); const [resendMessage,setResendMessage]=useState(""); const [needsVerification,setNeedsVerification]=useState(false);
  useEffect(() => { if (new URLSearchParams(window.location.search).get("error") === "auth_callback") setError("Your sign-in link could not be verified. Please try again."); setRememberMe(document.cookie.split("; ").some((cookie)=>cookie==="cravio_remember_me=1")); }, []);

  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      setRememberPreference(rememberMe);
      const supabase=createClient();
      const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(error) throw error;
      const accountType=String(data.user?.user_metadata?.account_type || "").toLowerCase();
      // Explicitly keep vendor/admin identities out of the customer portal, but
      // do not reject older customer accounts that predate account_type metadata.
      if(["vendor","admin","super_admin"].includes(accountType)) {
        await supabase.auth.signOut();
        throw new Error("This account uses a different Cravio sign-in. Please use the correct portal.");
      }
      const query=new URLSearchParams(window.location.search);
      const explicitNext=query.get("redirectTo")||query.get("redirect");
      const destinationFromQuery=safeInternalRedirect(explicitNext,"/explore");
      const hasSafeExplicitNext=Boolean(explicitNext&&destinationFromQuery!=="/explore" || explicitNext==="/explore");
      let destination=destinationFromQuery;
      if(!hasSafeExplicitNext&&data.user&&(accountType==="student"||accountType==="staff")){
        const isStaff=accountType==="staff";
        const {data:verification}=isStaff
          ?await supabase.from("staff_verifications").select("status").eq("user_id",data.user.id).maybeSingle()
          :await supabase.from("student_verifications").select("status").eq("user_id",data.user.id).maybeSingle();
        if(verification?.status!=="approved")destination=isStaff?"/verify-staff":"/verify-student";
      }
      router.replace(destination); router.refresh();
    } catch(err) { const message=err instanceof Error?err.message:"Unable to sign in. Please try again."; setError(/email not confirmed/i.test(message)?"Your email is not verified yet. Resend the confirmation link below.":/invalid login credentials/i.test(message)?"Email or password is incorrect. If you just created your account, verify your email first or reset your password.":message); setNeedsVerification(/email not confirmed|invalid login credentials/i.test(message)); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-[#fff8f3] px-5 py-10 text-[#1f1f1f]">
    <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_#572b1110] md:grid-cols-2">
      <section className="hidden flex-col justify-between bg-[#ff6b00] p-10 text-white md:flex">
        <Link href="/" className="inline-flex"><img src="/brand/logo-primary.png" alt="Cravio" className="h-10 w-auto brightness-0 invert" /></Link>
        <div><Utensils size={30}/><h1 className="mt-6 font-[family-name:var(--font-space-grotesk)] text-5xl font-bold leading-[1.05] tracking-[-2px]">Your campus cravings, sorted.</h1><p className="mt-4 max-w-xs text-sm leading-6 text-white/80">Sign in and get back to the good stuff. Great food is closer than you think.</p></div>
        <p className="text-xs text-white/70">Campus food, without the fuss.</p>
      </section>
      <section className="flex items-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="md:hidden"><img src="/brand/logo-primary.png" alt="Cravio" className="h-9 w-auto" /></Link>
          <p className="mt-8 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">WELCOME BACK</p>
          <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-[-1.5px]">Sign in to Cravio</h2>
          <p className="mt-2 text-sm text-[#8d837b]">Your next great meal is just around the corner.</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="block text-xs font-bold">Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="mt-2 h-12 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
            <label className="block text-xs font-bold">Password<span className="relative mt-2 block"><input required type={show?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" className="h-12 w-full rounded-xl border border-[#eae4de] px-4 pr-12 text-sm font-normal outline-none focus:border-[#ff6b00]"/><button type="button" onClick={()=>setShow(!show)} aria-label={show?"Hide password":"Show password"} className="absolute right-3 top-3.5 text-[#8d837b]">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
            <div className="flex items-center justify-between gap-3"><label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#6f665e]"><input type="checkbox" checked={rememberMe} onChange={e=>setRememberMe(e.target.checked)} className="h-4 w-4 accent-[#ff6b00]"/>Remember me</label><Link href="/forgot-password" className="text-xs font-bold text-[#ff6b00] hover:underline">Forgot password?</Link></div>
            {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}{needsVerification&&<button type="button" disabled={resending} onClick={async()=>{setResending(true);setResendMessage("");try{const {error}=await createClient().auth.resend({type:"signup",email:email.trim(),options:{emailRedirectTo:`${window.location.origin}/auth/callback?next=/`}});if(error)throw error;setResendMessage("If this email has an unverified Cravio account, a fresh confirmation link has been sent. Check spam too.");}catch(e){setResendMessage(e instanceof Error?e.message:"Could not resend confirmation.");}finally{setResending(false);}}} className="w-full rounded-lg border border-[#ffd2b4] p-3 text-xs font-bold text-[#c45b12]">{resending?"Sending confirmation…":"Resend email confirmation"}</button>}{resendMessage&&<p role="status" className="text-xs text-[#6e7669]">{resendMessage}</p>}
            <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b00] text-sm font-bold text-white transition hover:bg-[#e85f00] disabled:opacity-60">{busy?"Signing in...":"Sign in"} <ArrowRight size={16}/></button>
          </form>
          <p className="mt-7 text-center text-sm text-[#817971]">New to Cravio? <Link href="/signup" className="font-bold text-[#ff6b00]">Create an account</Link></p>
          <p className="mt-10 text-center text-[10px] text-[#aaa19a]">By continuing, you agree to Cravio’s terms and privacy policy.</p>
        </div>
      </section>
    </div>
  </main>;
}
