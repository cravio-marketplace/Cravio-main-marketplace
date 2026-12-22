"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type CampusVendor = {
 id:string;
 slug:string;
 name:string;
 description:string|null;
 address:string|null;
 logo_url:string|null;
 cover_url:string|null;
 is_accepting_orders:boolean;
 status:string;
 opening_hours:string|null;
 verification_status:string;
 featured:boolean;
 featuredPriority:number;
 ratingAverage:number|null;
 ratingCount:number;
 weeklyCompletedOrders:number;
};

export type CampusMenuVariant = {
 id:number;
 name:string;
 price:number;
 available:boolean;
 quantity:number|null;
};

export type CampusMenuItem = {
 id:number;
 vendor_id:string;
 name:string;
 price:number;
 category:string|null;
 available:boolean;
 quantity:number|null;
 meal_time:string[]|null;
 image_url:string|null;
 item_variants?:CampusMenuVariant[];
 customization_groups?:Array<{id:string;name:string;selection_type:"single"|"multiple";required?:boolean;min_selections?:number;max_selections?:number;options:Array<{id:string;name:string;price:number;available?:boolean;max_quantity?:number}>}>;
};

const slugify=(value:string)=>value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

// Null quantity means the vendor does not track stock for this item.
// A tracked quantity of zero (or less) must never be offered to customers.
const hasStock=(quantity:number|null|undefined)=>quantity==null||quantity>0;
type CatalogVendorRow = { id: string; business_name: string | null; description: string | null; address: string | null; logo_url: string | null; cover_url: string | null; is_accepting_orders: boolean; status: string; opening_hours: string | null; verification_status: string };
type ReviewStat = { vendor_id: string; average_rating: number | string | null; review_count: number | string | null };
type WeeklyVendorStat = { vendor_id: string; completed_orders: number | string | null };
type FeaturedPlacement = { vendor_id: string; menu_item_id: number; priority: number | null; expires_at: string | null };
const isVariantOrderable=(variant:CampusMenuVariant)=>variant.available===true&&hasStock(variant.quantity);
const isMenuItemOrderable=(item:CampusMenuItem)=>item.available===true&&hasStock(item.quantity)&&(!item.item_variants?.length||item.item_variants.some(isVariantOrderable));

export function useCampusCatalog(){
 const [vendors,setVendors]=useState<CampusVendor[]>([]);
 const [menu,setMenu]=useState<CampusMenuItem[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");

 useEffect(()=>{
  let active=true;
  const supabase=createClient();

  async function load(){
   try{
    const [vr,mr,fr,rr,wr]=await Promise.all([
     supabase.from("vendors")
      .select("id,business_name,description,address,logo_url,cover_url,is_accepting_orders,status,opening_hours,verification_status")
      .eq("verification_status","accepted")
      .eq("is_accepting_orders",true)
      .eq("status","open")
      .order("business_name"),
     supabase.from("menu_items")
      .select("id,vendor_id,name,price,category,available,quantity,meal_time,image_url,customization_groups,item_variants(id,name,price,available,quantity)")
      .eq("available",true)
      .order("id"),
     supabase.from("featured_items")
      .select("vendor_id,menu_item_id,priority,expires_at")
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .order("priority",{ascending:false}),
     supabase.rpc("get_vendor_review_stats"),
     supabase.rpc("get_vendor_weekly_stats")
    ]);

    if(vr.error)throw vr.error;
    if(mr.error)throw mr.error;
    // Featured placements and review aggregates only affect ranking. They must
    // never prevent the core vendor and menu catalog from rendering.
    if(fr.error)console.warn("[catalog] Featured placements unavailable:",fr.error);
    if(rr.error)console.warn("[catalog] Vendor review aggregates unavailable:",rr.error);
    if(wr.error)console.warn("[catalog] Weekly vendor stats unavailable:",wr.error);
    if(!active)return;

    const reviewRows = (rr.error ? [] : rr.data ?? []) as ReviewStat[];
    const ratingStats=new Map<string,{average:number;count:number}>(reviewRows.map((item: ReviewStat)=>[String(item.vendor_id),{average:Number(item.average_rating),count:Number(item.review_count)}] as [string,{average:number;count:number}]));
    const weeklyRows = (wr.error ? [] : wr.data ?? []) as WeeklyVendorStat[];
    const weeklyStats=new Map<string,number>(weeklyRows.map((item)=>[String(item.vendor_id),Number(item.completed_orders||0)]));
    const vendorRows = (vr.data ?? []) as CatalogVendorRow[];
    const eligibleVendors=vendorRows.map((v: CatalogVendorRow)=>({
     ...v,
     slug:slugify(v.business_name||v.id),
     name:v.business_name||"Campus vendor",
     featured:false,
     featuredPriority:0,
     ratingAverage:ratingStats.get(String(v.id))?.average??null,
     ratingCount:ratingStats.get(String(v.id))?.count??0,
     weeklyCompletedOrders:weeklyStats.get(String(v.id))??0
    })) as CampusVendor[];
    const eligibleVendorIds=new Set(eligibleVendors.map(v=>String(v.id)));

    const menuRows = (mr.data ?? []) as CampusMenuItem[];
    const eligibleMenu=menuRows.filter((raw: CampusMenuItem)=>{
     const item=raw as CampusMenuItem;
     return eligibleVendorIds.has(String(item.vendor_id))&&isMenuItemOrderable(item);
    }).map((raw: CampusMenuItem)=>{
     const item=raw as CampusMenuItem;
     return {
      ...item,
      item_variants:(item.item_variants??[]).filter(isVariantOrderable)
     };
    }) as CampusMenuItem[];

    const eligibleMenuIds=new Set(eligibleMenu.map(item=>String(item.id)));
    const featuredPriorityByVendor=new Map<string,number>();
    const featuredRows = (fr.error ? [] : fr.data ?? []) as FeaturedPlacement[];
    for(const placement of featuredRows){
     if(!eligibleMenuIds.has(String(placement.menu_item_id)))continue;
     const vendorId=String(placement.vendor_id),priority=Number(placement.priority||0);
     featuredPriorityByVendor.set(vendorId,Math.max(featuredPriorityByVendor.get(vendorId)??-1,priority));
    }
    const rankedVendors=eligibleVendors.map(v=>({
     ...v,
     featured:featuredPriorityByVendor.has(String(v.id)),
     featuredPriority:featuredPriorityByVendor.get(String(v.id))??-1
    }));
    setVendors(rankedVendors);
    setMenu(eligibleMenu);
    setError("");
   }catch(e){
    const detail = e && typeof e === "object" && "message" in e ? String((e as {message?:unknown}).message || "") : e instanceof Error ? e.message : "";
    if(active)setError(detail || "Could not load campus catalog. Check the catalog permissions and database connection.");
   }finally{
    if(active)setLoading(false);
   }
  }

  void load();
  const refreshCatalog=()=>{void load();};
  const handleVisibility=()=>{
   if(document.visibilityState==="visible")refreshCatalog();
  };
  const refreshInterval=window.setInterval(refreshCatalog,30000);
  window.addEventListener("focus",refreshCatalog);
  document.addEventListener("visibilitychange",handleVisibility);

  const channel=supabase.channel("customer-live-catalog")
   .on("postgres_changes",{event:"*",schema:"public",table:"menu_items"},refreshCatalog)
   .on("postgres_changes",{event:"*",schema:"public",table:"item_variants"},refreshCatalog)
   .on("postgres_changes",{event:"*",schema:"public",table:"vendors"},refreshCatalog)
   .subscribe();

  return()=>{
   active=false;
   window.clearInterval(refreshInterval);
   window.removeEventListener("focus",refreshCatalog);
   document.removeEventListener("visibilitychange",handleVisibility);
   void supabase.removeChannel(channel);
  };
 },[]);

 return {vendors,menu,loading,error};
}
