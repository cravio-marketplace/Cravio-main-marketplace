"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Utensils, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router=useRouter();
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [phone,setPhone]=useState(""); const [password,setPassword]=useState(""); const [accountType,setAccountType]=useState<"student"|"staff">("student"); const [show,setShow]=useState(false); const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const [sent,setSent]=useState(false); const [resending,setResending]=useState(false); const [resendMessage,setResendMessage]=useState("");
  const passwordChecks=[{label:"At least 8 characters",ok:password.length>=8},{label:"At least one letter",ok:/[A-Za-z]/.test(password)},{label:"At least one number",ok:/\d/.test(password)}];
  const passwordValid=passwordChecks.every(check=>check.ok);

  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); if(!email.trim().toLowerCase().endsWith("@gmail.com")){setError("Please use a Gmail address (@gmail.com) to create your Cravio account.");return;} if(!passwordValid){setError("Use at least 8 characters, including one letter and one number.");return;} setBusy(true);
    try {
      const supabase=createClient();
      const {data,error}=await supabase.auth.signUp({
        email:email.trim(),password,
        options:{emailRedirectTo:`${window.location.origin}/auth/callback?next=${accountType==="staff"?"/verify-staff":"/verify-student"}`,data:{full_name:name.trim(),phone:phone.trim(),account_type:accountType}}
      });
      if(error) throw error;
      if(data.session){router.replace(accountType==="staff"?"/verify-staff":"/verify-student");router.refresh();}
      else setSent(true);
    } catch(err){setError(err instanceof Error?err.message:"Unable to create your account.");}
    finally{setBusy(false);}
  }

  if(sent)return <main className="grid min-h-screen place-items-center bg-[#fff8f3] px-5"><section className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e9f8e6] text-[#3c8a45]"><CheckCircle2 size={27}/></span><h1 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold">Check your inbox</h1><p className="mt-3 text-sm leading-6 text-[#817971]">If a new account was created for <strong>{email}</strong>, a verification link should arrive. Already registered? Sign in or reset your password.</p><button type="button" disabled={resending} onClick={async()=>{setResending(true);setResendMessage("");try{const {error}=await createClient().auth.resend({type:"signup",email:email.trim(),options:{emailRedirectTo:`${window.location.origin}/auth/callback?next=${accountType==="staff"?"/verify-staff":"/verify-student"}`}});if(error)throw error;setResendMessage("Confirmation request submitted. Check inbox and spam.");}catch(e){setResendMessage(e instanceof Error?e.message:"Unable to resend confirmation.");}finally{setResending(false);}}} className="mt-5 w-full rounded-xl border border-[#ffd2b4] px-5 py-3 text-sm font-bold text-[#c45b12]">{resending?"Sending…":"Resend confirmation email"}</button>{resendMessage&&<p role="status" className="mt-3 text-xs text-[#817971]">{resendMessage}</p>}<Link href="/login" className="mt-4 inline-flex rounded-xl bg-[#ff6b00] px-5 py-3 text-sm font-bold text-white">Go to sign in</Link><Link href="/forgot-password" className="mt-4 block text-xs font-bold text-[#ff6b00]">Forgot password?</Link></section></main>;

  return <main className="min-h-screen bg-[#fff8f3] px-5 py-10 text-[#1f1f1f]"><div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_#572b1110] md:grid-cols-2">
    <section className="hidden flex-col justify-between bg-[#ff6b00] p-10 text-white md:flex"><Link href="/" className="inline-flex"><img src="/brand/logo-primary.png" alt="Cravio" className="h-10 w-auto brightness-0 invert" /></Link><div><Utensils size={30}/><h1 className="mt-6 font-[family-name:var(--font-space-grotesk)] text-5xl font-bold leading-[1.05] tracking-[-2px]">Good food. Better breaks.</h1><p className="mt-4 max-w-xs text-sm leading-6 text-white/80">Discover campus vendors, order ahead, and make every break count.</p></div><p className="text-xs text-white/70">Campus food, without the fuss.</p></section>
    <section className="flex items-center px-6 py-10 sm:px-12"><div className="mx-auto w-full max-w-sm"><Link href="/" className="md:hidden"><img src="/brand/logo-primary.png" alt="Cravio" className="h-9 w-auto" /></Link><p className="mt-7 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">JOIN THE CAMPUS TABLE</p><h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-[-1.5px]">Create your account</h2><p className="mt-2 text-sm text-[#8d837b]">A better way to find and order your campus favourites.</p>
      <section className="mt-5 rounded-2xl border border-[#eee9e5] bg-[#fffdfb] p-4"><p className="text-xs font-bold">I am joining Cravio as</p><div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={()=>setAccountType("student")} aria-pressed={accountType==="student"} className={`rounded-xl border px-3 py-3 text-left transition ${accountType==="student"?"border-[#ff6b00] bg-[#fff0e5]":"border-[#eae4de] bg-white"}`}><span className="block text-sm font-bold">Student</span><span className="mt-1 block text-[11px] text-[#817971]">Verify with MIU matric number and student ID.</span></button><button type="button" onClick={()=>setAccountType("staff")} aria-pressed={accountType==="staff"} className={`rounded-xl border px-3 py-3 text-left transition ${accountType==="staff"?"border-[#ff6b00] bg-[#fff0e5]":"border-[#eae4de] bg-white"}`}><span className="block text-sm font-bold">Staff</span><span className="mt-1 block text-[11px] text-[#817971]">Verify with MIU staff ID and staff card.</span></button></div><p className="mt-3 text-[11px] leading-5 text-[#817971]">Choose one account type. You can browse while verification is pending, but checkout stays locked until approval.</p></section>
      <form onSubmit={submit} className="mt-6 space-y-3.5">
        <label className="block text-xs font-bold">Full name<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="Your full name" className="mt-1.5 h-11 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
        <label className="block text-xs font-bold">Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="you@gmail.com" className="mt-1.5 h-11 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
        <label className="block text-xs font-bold">Phone number<input required type="tel" value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel" placeholder="080 1234 5678" className="mt-1.5 h-11 w-full rounded-xl border border-[#eae4de] px-4 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label>
        <label className="block text-xs font-bold">Password<span className="relative mt-1.5 block"><input required minLength={8} type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" className="h-11 w-full rounded-xl border border-[#eae4de] px-4 pr-12 text-sm font-normal outline-none focus:border-[#ff6b00]"/><button type="button" onClick={()=>setShow(!show)} aria-label={show?"Hide password":"Show password"} className="absolute right-3 top-3 text-[#8d837b]">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
        <ul aria-label="Password requirements" className="space-y-1 text-[11px] text-[#817971]">{passwordChecks.map(check=><li key={check.label} className={check.ok?"text-[#34783c]":"text-[#817971]"}>{check.ok?"✓":"○"} {check.label}</li>)}</ul>
        {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b00] text-sm font-bold text-white transition hover:bg-[#e85f00] disabled:opacity-60">{busy?"Creating account...":"Create account"} <ArrowRight size={16}/></button>
      </form>
      <p className="mt-5 text-center text-sm text-[#817971]">Already have an account? <Link href="/login" className="font-bold text-[#ff6b00]">Sign in</Link></p>
      <p className="mt-6 text-center text-[10px] leading-5 text-[#aaa19a]">By creating an account, you agree to Cravio’s terms and privacy policy.</p>
    </div></section>
  </div></main>;
}
