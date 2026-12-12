import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, Heart, MapPin, Package, Settings, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/auth/logout-button";

// This page is personalized and reads the authenticated session from cookies.
export const instant = false;

export default async function ProfilePage(){
 await connection();
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user) redirect("/login");
 const name=String(user.user_metadata?.full_name||user.user_metadata?.name||"Cravio customer");
 const accountType=user.user_metadata?.account_type==="staff"?"staff":"student";
 const {data:verification}=await supabase.from(accountType==="staff"?"staff_verifications":"student_verifications").select("status,rejection_reason").eq("user_id",user.id).maybeSingle();
 const verificationStatus=verification?.status||"unverified";
 const verificationHref=accountType==="staff"?"/verify-staff":"/verify-student";
 const identityLabel=accountType==="staff"?"STAFF STATUS":"STUDENT STATUS";
 const identityName=accountType==="staff"?"MIU staff":"MIU student";
 const identityDescription=accountType==="staff"?"Submit your staff ID number and MIU staff ID to unlock checkout.":"Submit your matriculation number and MIU student ID to unlock checkout.";
 const initials=name.split(/\s+/).filter(Boolean).slice(0,2).map((part:string)=>part[0]?.toUpperCase()).join("")||"C";
 return <main className="min-h-screen bg-[#fffdfb] text-[#1f1f1f]"><header className="border-b border-[#eee9e5] bg-white"><div className="mx-auto flex h-[68px] max-w-[1050px] items-center justify-between px-5"><Link href="/" className="font-[family-name:var(--font-space-grotesk)] text-[27px] font-bold tracking-[-1.7px]">cravio<span className="text-[#ff6b00]">.</span></Link><LogoutButton/></div></header>
 <div className="mx-auto max-w-[900px] px-5 py-10 md:py-14"><p className="text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">YOUR ACCOUNT</p><h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-[-2px]">Hey, {name.split(" ")[0]}<span className="text-[#ff6b00]">.</span></h1><p className="mt-2 text-sm text-[#898078]">Manage your Cravio account and orders.</p>
 <section className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#eee9e5] bg-white p-5 sm:flex-row sm:items-center sm:p-6"><div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#fff0e5] font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#ff6b00]">{initials}</div><div className="min-w-0 flex-1"><h2 className="font-bold">{name}</h2><p className="mt-1 break-all text-sm text-[#8d837b]">{user.email}</p><p className="mt-2 text-[10px] text-[#a19891]">Customer account</p></div><Link href="/settings" className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#eae4de] px-4 py-3 text-xs font-bold hover:border-[#ffb17c]">Edit account <ArrowRight size={14}/></Link></section>
 <section className={`mt-6 rounded-2xl border p-5 ${verificationStatus==="approved"?"border-[#cde8c8] bg-[#f1faef]":"border-[#f0d9b9] bg-[#fff9ef]"}`}><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[1.5px] text-[#a17b54]">{identityLabel}</p><h2 className="mt-1 text-sm font-bold">{verificationStatus==="approved"?(accountType==="staff"?"Verified MIU staff":"Verified MIU student"):verificationStatus==="pending"?"Verification under review":verificationStatus==="rejected"?"Verification needs attention":(accountType==="staff"?"Staff verification incomplete":"Student verification incomplete")}</h2><p className="mt-1 text-xs text-[#817971]">{verificationStatus==="approved"?(accountType==="staff"?"Your staff status is approved.":"Your student status is approved."):verificationStatus==="pending"?"You can browse Cravio, but checkout is locked until approval.":verificationStatus==="rejected"?(verification?.rejection_reason||"Update your details and resubmit."):"Submit your matriculation number and MIU student ID to unlock checkout."}</p></div><Link href={verificationHref} className="rounded-xl bg-[#ff6b00] px-4 py-3 text-xs font-bold text-white">{verificationStatus==="approved"?"View status":verificationStatus==="pending"?"View status":verificationStatus==="rejected"?"Resubmit":(accountType==="staff"?"Verify staff status":"Verify student status")}</Link></div></section>
 <div className="mt-6 grid gap-3 sm:grid-cols-2"><Link href="/orders" className="group flex items-center gap-4 rounded-2xl border border-[#eee9e5] bg-white p-5 hover:border-[#ffc49b]"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff1e7] text-[#ff6b00]"><Package size={20}/></span><span className="flex-1"><strong className="block text-sm">My orders</strong><small className="mt-1 block text-xs text-[#938980]">View order history and pickup updates</small></span><ArrowRight size={16} className="text-[#aaa19a] group-hover:text-[#ff6b00]"/></Link>
 <Link href="/favorites" className="group flex items-center gap-4 rounded-2xl border border-[#eee9e5] bg-white p-5 hover:border-[#ffc49b]"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff1e7] text-[#ff6b00]"><Heart size={20}/></span><span className="flex-1"><strong className="block text-sm">Saved favourites</strong><small className="mt-1 block text-xs text-[#938980]">Your favourite vendors and meals</small></span><ArrowRight size={16} className="text-[#aaa19a] group-hover:text-[#ff6b00]"/></Link>
 <Link href="/settings" className="group flex items-center gap-4 rounded-2xl border border-[#eee9e5] bg-white p-5 hover:border-[#ffc49b]"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff1e7] text-[#ff6b00]"><Settings size={20}/></span><span className="flex-1"><strong className="block text-sm">Account settings</strong><small className="mt-1 block text-xs text-[#938980]">Personal information and security</small></span><ArrowRight size={16} className="text-[#aaa19a] group-hover:text-[#ff6b00]"/></Link>
 <div className="flex items-center gap-4 rounded-2xl border border-[#eee9e5] bg-white p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff1e7] text-[#ff6b00]"><MapPin size={20}/></span><span><strong className="block text-sm">Campus</strong><small className="mt-1 block text-xs text-[#938980]">Campus selection will be enabled with profile setup</small></span></div></div>
 <div className="mt-8 rounded-xl bg-[#f8f5f2] p-4 text-xs leading-5 text-[#81776f]"><UserRound size={15} className="mb-2 text-[#ff6b00]"/>Your account identity is read from Supabase Auth. Campus and extended profile fields will be connected after confirming the existing customer profile schema.</div>
 </div></main>;
}
