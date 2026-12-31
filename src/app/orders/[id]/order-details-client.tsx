"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Clock3, MapPin, ShieldCheck, Star, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/components/cart-provider";
import BackButton from "@/components/back-button";
import CustomerHeader from "@/components/customer-header";

type Order={id:number;vendor_id:string;items:Array<{name:string;quantity:number;price:number;base_price?:number;customizations?:Array<{group_name:string;option_name:string;quantity:number;subtotal:number}>;special_instructions?:string}>;total_price:number;subtotal_price?:number;service_fee?:number;payment_method:string;payment_status:string;status:string;rejection_reason?:string|null;rejected_at?:string|null;payment_expires_at:string|null;paid_at:string|null;gateway_fee_kobo:number;pickup_code:string|null;pickup_point:string;pickup_instructions:string|null;created_at:string};
const money=(n:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",minimumFractionDigits:0,maximumFractionDigits:2}).format(n/100);
const label=(s:string)=>s.replace(/_/g," ").replace(/\b\w/g,m=>m.toUpperCase());
const stages=["pending","accepted","ready","completed"];

export default function OrderDetailsClient() {
 const {id}=useParams<{id:string}>();
 const searchParams=useSearchParams();
 const paymentReturn=searchParams.get("payment")==="return";
 const returnTransactionId=searchParams.get("transaction_id")||"";
 const returnTxRef=searchParams.get("tx_ref")||"";
 const {clearCart}=useCart();
 const [paymentBusy,setPaymentBusy]=useState(false);
 const [cancelBusy,setCancelBusy]=useState(false);
 const [cancelError,setCancelError]=useState("");
 const [cancelConfirmOpen,setCancelConfirmOpen]=useState(false);
 const [paymentError,setPaymentError]=useState("");
 const verifiedReturnRef=useRef<string|null>(null);
 const [order,setOrder]=useState<Order|null>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [refreshError,setRefreshError]=useState("");
 const hasLoadedOrder=useRef(false);
 const [review,setReview]=useState<{rating:number;comment:string;created_at:string}|null>(null);
 const [reviewRating,setReviewRating]=useState(0);
 const [hoverReviewRating,setHoverReviewRating]=useState(0);
 const activeReviewRating=hoverReviewRating||reviewRating;
 const reviewRatingLabel=["","Poor","Fair","Good","Very good","Excellent"][activeReviewRating];
 const [reviewComment,setReviewComment]=useState("");
 const [reviewBusy,setReviewBusy]=useState(false);
 const [reviewLoading,setReviewLoading]=useState(false);
 const [reviewError,setReviewError]=useState("");
 const reviewChecked=useRef(false);
 useEffect(()=>{
  reviewChecked.current=false;
  setReview(null);setReviewError("");setReviewComment("");
  let active=true;
  const supabase=createClient();
  async function load(){
   try{
    const api=(process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/, "");
    if(!api)throw new Error("Order tracking is not configured. The customer API URL is missing.");
    const {data:{session}}=await supabase.auth.getSession();
    if(!session){window.location.assign(`/login?redirect=/orders/${id}`);return;}
    const response=await fetch(`${api}/api/customer/orders/${encodeURIComponent(id)}`,{headers:{Authorization:`Bearer ${session.access_token}`}});
    const payload=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(payload.error||"Unable to load this order.");
    let loadedOrder=payload.order||null;
    if(active&&loadedOrder){
     setOrder(loadedOrder);
     setError("");
     setRefreshError("");
     hasLoadedOrder.current=true;
    }
    if(paymentReturn&&returnTxRef&&loadedOrder?.payment_method==="flutterwave"&&loadedOrder.payment_status!=="paid"&&verifiedReturnRef.current!==returnTransactionId){
     verifiedReturnRef.current=returnTransactionId;
     const verifyResponse=await fetch(`${api}/api/customer/orders/${encodeURIComponent(id)}/payment/verify`,{
      method:"POST",
      headers:{"Content-Type":"application/json",Authorization:`Bearer ${session.access_token}`},
      body:JSON.stringify({transaction_id:returnTransactionId||undefined,tx_ref:returnTxRef})
     });
     const verifyPayload=await verifyResponse.json().catch(()=>({}));
     if(!verifyResponse.ok)setPaymentError(verifyPayload.error||"Payment is still being verified. This page will refresh automatically.");
     const refreshed=await fetch(`${api}/api/customer/orders/${encodeURIComponent(id)}`,{headers:{Authorization:`Bearer ${session.access_token}`},cache:"no-store"});
     const refreshedPayload=await refreshed.json().catch(()=>({}));
     if(refreshed.ok)loadedOrder=refreshedPayload.order||loadedOrder;
    }
    if(active){
     setOrder(loadedOrder);
     setError("");
     setRefreshError("");
     hasLoadedOrder.current=Boolean(loadedOrder);
    }
    if(loadedOrder?.payment_method==="flutterwave"&&loadedOrder.payment_status==="paid")clearCart();
    if(loadedOrder?.status==="completed"&&!reviewChecked.current){
     setReviewLoading(true);
     const reviewResponse=await fetch(`${api}/api/customer/orders/${encodeURIComponent(id)}/review`,{headers:{Authorization:`Bearer ${session.access_token}`},cache:"no-store"});
     const reviewPayload=await reviewResponse.json().catch(()=>({}));
     if(!reviewResponse.ok)throw new Error(reviewPayload.error||"Unable to load your review status.");
     if(active)setReview(reviewPayload.review||null);
     reviewChecked.current=true;
     if(active)setReviewLoading(false);
    }
   }catch(e){if(active){
    const message=e instanceof Error?e.message:"Unable to load this order.";
    if(hasLoadedOrder.current)setRefreshError(message);
    else setError(message);
    setReviewLoading(false);
   }}
   finally{if(active)setLoading(false);}
  }
  void load();
  const pollTimer=window.setInterval(()=>{void load();},15000);
  const channel=supabase.channel("customer-order-"+id)
   .on("postgres_changes",{event:"UPDATE",schema:"public",table:"orders",filter:"id=eq."+id},()=>{void load()})
   .subscribe();
  return()=>{active=false;window.clearInterval(pollTimer);void supabase.removeChannel(channel);};
 },[id,paymentReturn,returnTransactionId,returnTxRef,clearCart]);
 async function continuePayment(){
  if(paymentBusy)return;
  setPaymentBusy(true);setPaymentError("");
  try{
   const supabase=createClient();
   const {data:{session},error:sessionError}=await supabase.auth.getSession();
   if(sessionError||!session)throw new Error("Sign in again to continue payment.");
   const api=(process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/,"");
   const response=await fetch(`${api}/api/customer/orders/${encodeURIComponent(id)}/payment`,{method:"POST",headers:{Authorization:`Bearer ${session.access_token}`}});
   const payload=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(payload.error||"Unable to continue payment.");
   if(payload.checkout_url){window.location.assign(payload.checkout_url);return;}
   if(payload.already_paid){window.location.reload();return;}
   throw new Error("A secure payment link was not returned.");
  }catch(e){setPaymentError(e instanceof Error?e.message:"Unable to continue payment.");}
  finally{setPaymentBusy(false);}
 }
 async function cancelOrder(){
  if(!order||cancelBusy)return;
  setCancelBusy(true);setCancelError("");
  try{
   const supabase=createClient();
   const {data:{session},error:sessionError}=await supabase.auth.getSession();
   if(sessionError||!session)throw new Error("Sign in again to cancel this order.");
   const api=(process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/,"");
   const response=await fetch(api+"/api/customer/orders/"+encodeURIComponent(id)+"/cancel",{method:"POST",headers:{Authorization:"Bearer "+session.access_token,"Content-Type":"application/json"},body:JSON.stringify({reason:"Cancelled by customer"})});
   const payload=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(payload.error||"Unable to cancel this order.");
   if(payload.order)setOrder(payload.order);
   setCancelConfirmOpen(false);
  }catch(e){setCancelError(e instanceof Error?e.message:"Unable to cancel this order.");}
  finally{setCancelBusy(false);}
 }
 async function submitReview(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!order||reviewBusy||review)return;
  setReviewBusy(true);setReviewError("");
  try{
   const supabase=createClient();
   const {data:{session},error:sessionError}=await supabase.auth.getSession();
   if(sessionError||!session)throw new Error("Sign in again to submit your review.");
   const api=(process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/, "");
   if(!api)throw new Error("The customer API is not configured.");
   const response=await fetch(api+"/api/customer/orders/reviews",{
    method:"POST",
    headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token},
    body:JSON.stringify({order_id:order.id,rating:reviewRating,comment:reviewComment.trim()})
   });
   const payload=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(payload.error||"Unable to submit your review.");
   setReview(payload.review||{rating:reviewRating,comment:reviewComment.trim(),created_at:new Date().toISOString()});
  }catch(e){setReviewError(e instanceof Error?e.message:"Unable to submit your review.");}
  finally{setReviewBusy(false);}
 }
 const stageIndex=order?stages.indexOf(order.status):-1;
 return <main className="min-h-screen bg-[#fffdfb] text-[#1f1f1f]">
  <CustomerHeader active="profile"/>
  <div className="customer-order-print mx-auto max-w-[760px] px-5 pb-28 pt-9 md:px-8 md:pt-14">{order&&<BackButton fallback="/orders" className="no-print">Back</BackButton>} {order&&<button type="button" onClick={()=>window.print()} className="no-print ml-4 rounded-xl border border-[#eae4de] bg-white px-4 py-2 text-xs font-bold text-[#6f665e] hover:border-[#ffb27f]">Print / save receipt</button>}
   {loading?<div className="mt-8 rounded-3xl border border-[#eee9e5] bg-white p-12 text-center text-sm text-[#8d837b]">Loading order…</div>:error?<div role="alert" className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}<Link href="/orders" className="mt-4 block font-bold underline">Return to order history</Link></div>:!order?<div className="mt-8 rounded-3xl border border-[#eee9e5] bg-white p-12 text-center text-sm text-[#8d837b]">This order could not be found.</div>:<><section className="mt-8 rounded-3xl border border-[#eee9e5] bg-white p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">ORDER CONFIRMATION</p><h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold">Order #{order.id}</h1><p className="mt-1 text-xs text-[#8d837b]">{new Date(order.created_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</p></div><span className="rounded-full bg-[#fff1e7] px-3 py-2 text-[10px] font-extrabold text-[#a45117]">{label(order.status)}</span></div>
   {order.status==="rejected"?<div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">The vendor could not accept this order.{order.rejection_reason ? ` Reason: ${order.rejection_reason}` : " Please contact Cravio support if you need help."}</div>:order.status==="cancelled"?<div className="mt-6 rounded-xl bg-[#f7f3ef] p-4 text-sm text-[#756b63]">This order has been cancelled. Any reserved stock has been released.</div>:<div className="mt-7 grid grid-cols-4 gap-2">{stages.map((stage,index)=><div key={stage}><div className={`h-1.5 rounded-full transition-all duration-700 ease-out ${stageIndex>=index?"bg-[#ff6b00]":"bg-[#eee9e5]"}`}/><p className={`mt-2 text-[9px] font-bold transition-colors duration-500 sm:text-[10px] ${stageIndex>=index?"text-[#a45117]":"text-[#a49a91]"}`}>{label(stage)}</p></div>)}</div>}
   {order.status==="ready"&&order.pickup_code&&<div className="mt-6 rounded-2xl border border-[#bfe1bd] bg-[#f0faef] p-5 text-center"><p className="text-[10px] font-extrabold tracking-wider text-[#397b40]">YOUR PICKUP CODE</p><p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-[8px] text-[#245e2b]">{order.pickup_code}</p><p className="mt-2 text-xs text-[#547b57]">Show this code to the vendor when collecting your order.</p></div>}
  </section>
  {order.status==="pending"&&order.payment_status==="unpaid"&&<section className="no-print mt-4 rounded-2xl border border-[#f2d8c8] bg-[#fff8f3] p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-sm font-bold">Need to change your mind?</h2><p className="mt-1 text-xs leading-5 text-[#8d7566]">You can cancel while the vendor has not accepted this order. Reserved stock will be released. Online payments that settle after cancellation are routed into the refund process.</p></div><button type="button" onClick={()=>setCancelConfirmOpen(true)} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50"><XCircle size={15}/>Cancel order</button></div>{cancelError&&<p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">{cancelError}</p>}</section>}
  {refreshError&&order&&<p role="status" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">Connection interrupted. Your last saved order details remain visible. Reconnecting automatically. ({refreshError})</p>}
  {cancelConfirmOpen&&<div className="no-print fixed inset-0 z-[90] flex items-center justify-center bg-black/45 p-4" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget&&!cancelBusy)setCancelConfirmOpen(false);}}><section role="dialog" aria-modal="true" aria-labelledby="cancel-order-title" className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl"><h2 id="cancel-order-title" className="text-lg font-bold">Cancel this order?</h2><p className="mt-2 text-sm leading-6 text-[#756b63]">The vendor will no longer prepare this order. Any stock reserved for it will be returned. If an online payment settles late, it will be handled by the refund process.</p>{cancelError&&<p role="alert" className="mt-3 text-xs text-red-600">{cancelError}</p>}<div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" disabled={cancelBusy} onClick={()=>setCancelConfirmOpen(false)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700">Keep order</button><button type="button" disabled={cancelBusy} onClick={cancelOrder} className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{cancelBusy?"Cancelling…":"Yes, cancel order"}</button></div></section></div>}
  <section className="mt-4 rounded-2xl border border-[#eee9e5] bg-white p-5"><h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold">Items ordered</h2><div className="mt-4 space-y-3">{order.items?.map((item,index)=><div key={index} className="space-y-1"><div className="flex justify-between gap-3 text-sm"><span className="text-[#726960]">{item.quantity} × {item.name}</span><strong>{money(item.price*item.quantity)}</strong></div><p className="ml-4 text-[10px] text-[#8d837b]">Base price: {money(item.base_price??item.price)} each</p>{item.customizations&&item.customizations.length>0&&<div className="ml-4 space-y-1">{item.customizations.map((choice,choiceIndex)=><p key={choice.group_name+choice.option_name+choiceIndex} className="text-[11px] text-[#8b6b55]">{choice.group_name}: {choice.quantity} × {choice.option_name} · {money(choice.subtotal)}</p>)}</div>}{item.special_instructions&&<p className="ml-4 rounded-lg bg-[#fff8f2] px-3 py-2 text-[11px] text-[#8b6b55]">Preparation: {item.special_instructions}</p>}</div>)}</div><div className="my-4 border-t border-[#eee9e5]"/><div className="flex justify-between text-sm"><span className="text-[#817971]">Food subtotal</span><strong>{money(order.subtotal_price??(order.total_price-(order.service_fee||0)))}</strong></div><div className="mt-2 flex justify-between text-sm"><span className="text-[#817971]">Service fee</span><strong>{(order.service_fee||0)===0?"Free":money(order.service_fee||0)}</strong></div><div className="my-3 border-t border-[#eee9e5]"/><div className="flex justify-between text-sm"><span className="text-[#817971]">Total</span><strong className="text-lg">{money(order.total_price)}</strong></div></section>
  <section className="mt-4 rounded-2xl border border-[#eee9e5] bg-white p-5"><h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold">Pickup & payment</h2><div className="mt-4 flex gap-3"><MapPin size={17} className="mt-0.5 text-[#ff6b00]"/><div><p className="text-xs font-bold">Pickup point</p><p className="mt-1 text-sm text-[#756b63]">{order.pickup_point}</p>{order.pickup_instructions&&<p className="mt-1 text-xs text-[#8d837b]">{order.pickup_instructions}</p>}</div></div><div className="mt-4 flex gap-3"><ShieldCheck size={17} className="mt-0.5 text-[#ff6b00]"/><div><p className="text-xs font-bold">{label(order.payment_method)} · {label(order.payment_status)}</p><p className="mt-1 text-xs text-[#8d837b]">{order.payment_method==="flutterwave"?(order.payment_status==="paid"?"Flutterwave has confirmed your payment. The vendor can now process your order.":order.payment_status==="expired"?"The 15-minute payment window expired. Your reserved stock has been released.":order.payment_status==="refunded"?"Your online payment has been refunded.":order.payment_status==="refund_pending"?"Your refund is being processed.":"Complete online payment within 15 minutes. The vendor will only receive your order after payment is verified."):"Pay the vendor when you collect your order."}</p></div></div>{order.payment_method==="flutterwave"&&order.payment_status==="unpaid"&&order.status==="pending"&&<div className="mt-5"><button onClick={continuePayment} disabled={paymentBusy} className="w-full rounded-xl bg-[#ff6b00] px-4 py-3 text-xs font-extrabold text-white disabled:opacity-60">{paymentBusy?"Preparing secure checkout…":"Continue to Flutterwave payment"}</button></div>}{paymentError&&<p role="status" className="mt-3 rounded-lg bg-[#fff8f2] p-3 text-xs text-[#9a531d]">{paymentError}</p>}</section>
  {order.status==="completed"&&<section className="mt-4 rounded-2xl border border-[#eee9e5] bg-white p-5 sm:p-6"><h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold">Rate your experience</h2><p className="mt-1 text-xs text-[#8d837b]">Only completed Cravio orders can be reviewed.</p>{reviewLoading?<p className="mt-4 text-xs text-[#8d837b]">Checking your review…</p>:review?<div className="mt-4 rounded-xl bg-[#f8f5f2] p-4"><div className="flex items-center gap-1 text-[#d58b18]">{Array.from({length:5},(_,i)=><Star key={i} size={17} fill={i<review.rating?"currentColor":"none"}/>)}</div><p className="mt-2 text-sm font-semibold">Thank you for your verified-purchase review.</p>{review.comment&&<p className="mt-2 text-sm leading-6 text-[#756b63]">{review.comment}</p>}</div>:<form onSubmit={submitReview} className="mt-4"><p className="text-xs font-bold">Your rating</p><p className="mt-1 text-[11px] text-[#8d837b]">Tap a star to select your rating. You can change it before submitting.</p><div className="mt-2 flex items-center gap-2" role="group" aria-label="Your rating">{[1,2,3,4,5].map(value=><button key={value} type="button" aria-pressed={reviewRating===value} aria-label={`${value} star${value===1?"":"s"}: ${["","Poor","Fair","Good","Very good","Excellent"][value]}`} onMouseEnter={()=>setHoverReviewRating(value)} onMouseLeave={()=>setHoverReviewRating(0)} onClick={()=>{setReviewRating(value);setHoverReviewRating(0);}} className={`review-star-button ${value<=activeReviewRating?"is-active":""}`}><Star className="review-star-icon" size={30} fill={value<=activeReviewRating?"currentColor":"none"}/></button>)}<span aria-live="polite" className="ml-1 text-xs font-semibold text-[#9a6a37]">{reviewRatingLabel}</span></div><label className="mt-4 block text-xs font-bold">Comment <span className="font-normal text-[#938980]">(optional)</span><textarea value={reviewComment} onChange={e=>setReviewComment(e.target.value.slice(0,1000))} rows={3} placeholder="Share a little about your experience..." className="mt-2 w-full rounded-xl border border-[#eae4de] p-3 text-sm font-normal outline-none focus:border-[#ff6b00]"/></label><p className="mt-1 text-right text-[10px] text-[#a19891]">{reviewComment.length}/1000</p>{reviewError&&<p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">{reviewError}</p>}<button disabled={reviewBusy||reviewRating===0} className="mt-4 rounded-xl bg-[#ff6b00] px-5 py-3 text-xs font-bold text-white disabled:opacity-60">{reviewBusy?"Submitting review…":reviewRating===0?"Select a star rating":"Submit review"}</button></form>}</section>}
  </>}
   <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#9a9189]"><Clock3 size={14}/> Order status updates automatically while this page is open.</div>
  </div><style jsx global>{`.review-star-button{display:grid;place-items:center;border-radius:10px;padding:5px;color:#d9d1ca;transition:transform 180ms ease,color 180ms ease,background-color 180ms ease}.review-star-button:hover,.review-star-button:focus-visible{transform:translateY(-2px) scale(1.12);background:#fff5e8;outline:2px solid #ffd4b2;outline-offset:1px}.review-star-button.is-active{color:#e99a19}.review-star-icon{filter:drop-shadow(0 1px 1px rgba(155,95,20,.12));transition:transform 180ms ease}.review-star-button.is-active .review-star-icon{animation:cravio-star-pop 260ms cubic-bezier(.2,.8,.2,1)}@keyframes cravio-star-pop{0%{transform:scale(.72) rotate(-12deg)}65%{transform:scale(1.2) rotate(5deg)}100%{transform:scale(1) rotate(0)}}@media (prefers-reduced-motion:reduce){.review-star-button,.review-star-icon{animation:none!important;transition:none!important}}@media print { body * { visibility: hidden !important; } .customer-order-print, .customer-order-print * { visibility: visible !important; } .customer-order-print { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; max-width: none !important; padding: 0 !important; } .no-print { display: none !important; } }`}</style><footer className="no-print border-t border-[#eee9e5] py-7 text-center text-[11px] text-[#a19891]">© 2026 Cravio · Campus food, without the fuss.</footer>
 </main>;
}
