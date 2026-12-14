"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { UserRound } from "lucide-react";
import { FavoriteButton } from "@/components/favorite-button";
import { useCampusCatalog } from "@/lib/catalog";
import {
  ArrowRight, Search, ShoppingBag, Clock3, Star, Heart, Plus,
  Utensils, Coffee, Sandwich, CakeSlice, CupSoda, Salad, MapPin,
} from "lucide-react";

const categories = [
  { name: "Rice & meals", icon: Utensils },
  { name: "Fast food", icon: Sandwich },
  { name: "Snacks", icon: Salad },
  { name: "Drinks", icon: CupSoda },
  { name: "Breakfast", icon: Coffee },
  { name: "Desserts", icon: CakeSlice },
];

const money = (amount: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount/100);

export default function Home() {
  const { vendors: liveVendors, menu: liveMenu, loading: catalogLoading, error: catalogError } = useCampusCatalog();
  const vendors = liveVendors.slice(0,3).map(v=>({slug:v.slug,name:v.name,type:v.description||"Campus vendor",rating:"New",time:"Pickup",image:v.cover_url||v.logo_url||"",tag:"Verified campus vendor"}));
  const meals = liveMenu.filter(m=>liveVendors.some(v=>v.id===m.vendor_id)).slice(0,4).map(m=>{const v=liveVendors.find(v=>v.id===m.vendor_id)!;return {id:m.id,name:m.name,vendor:v.name,price:m.price,category:m.category||"Meals",image:m.image_url||v.cover_url||v.logo_url||"",badge:"Available",vendorSlug:v.slug}});
  const [currentUser, setCurrentUser] = useState<{ email?: string; name: string; avatarUrl?: string } | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      if (active) {
        setCurrentUser(data.session?.user ? { email: data.session.user.email ?? undefined, name: String(data.session.user.user_metadata?.full_name || data.session.user.email?.split("@")[0] || "Account"), avatarUrl: typeof data.session.user.user_metadata?.avatar_url === "string" ? data.session.user.user_metadata.avatar_url : undefined } : null);
        setAuthReady(true);
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (active) setCurrentUser(session?.user ? { email: session.user.email ?? undefined, name: String(session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || "Account"), avatarUrl: typeof session.user.user_metadata?.avatar_url === "string" ? session.user.user_metadata.avatar_url : undefined } : null);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const filteredMeals = useMemo(() => meals.filter((meal) =>
    (activeCategory === "All" || meal.category === activeCategory) &&
    (meal.name.toLowerCase().includes(query.toLowerCase()) || meal.vendor.toLowerCase().includes(query.toLowerCase()))
  ), [meals, query, activeCategory]);

  return (
    <main className="cravio-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand-logo-link" aria-label="Cravio home"><img src="/brand/logo-primary.png" alt="Cravio" className="brand-logo" /></Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            <Link className="nav-active" href="/">Home</Link><Link href="/explore">Explore</Link><Link href="/favorites">Favorites</Link><Link href="/orders">My orders</Link>
          </nav>
          <div className="header-actions">
            {!authReady ? (
              <span className="sign-in" aria-live="polite" />
            ) : currentUser ? (
              <Link href="/profile" className="inline-flex items-center gap-2 rounded-full border border-[#eee5df] py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#1f1f1f] transition hover:border-[#ff6b00]"><span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-[#fff0e5] text-xs font-bold text-[#d95700]">{currentUser.avatarUrl ? <img src={currentUser.avatarUrl} alt="" className="h-full w-full object-cover"/> : currentUser.name.trim().charAt(0).toUpperCase() || <UserRound size={16}/>}</span><span className="max-w-[120px] truncate">{currentUser.name.split(/\s+/)[0]}</span></Link>
            ) : (
              <>
                <Link href="/login" className="sign-in">Sign in</Link>
                <Link href="/signup" className="header-signup">Create account</Link>
              </>
            )}
            <Link href="/cart" className="cart-button" aria-label="Open cart"><ShoppingBag size={19}/><span>Cart</span><b>0</b></Link>
          </div>
        </div>
      </header>

      <section className="hero-wrap">
        <div className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot"/> MADE FOR CAMPUS LIFE</div>
            <h1>Your campus cravings,<br/><em>sorted.</em></h1>
            <p>Discover the meals you love, order ahead, and spend less time in queues.</p>
            <div className="hero-ctas"><Link href="/explore" className="btn-primary">Explore meals <ArrowRight size={18}/></Link><Link href="/explore" className="btn-quiet">Browse vendors</Link></div>
            <div className="hero-proof"><div className="avatar-stack"><span>J</span><span>A</span><span>M</span></div><span><strong>Good food, less waiting.</strong><small>Campus life just got tastier.</small></span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-image" role="img" aria-label="Delicious jollof rice with chicken"/>
            <div className="floating-note note-rating"><span className="rating-star"><Star size={14} fill="currentColor"/></span><div><strong>4.9/5</strong><small>Loved by students</small></div></div>
            <div className="floating-note note-pickup"><span className="pickup-icon"><Clock3 size={17}/></span><div><strong>Skip the queue</strong><small>Order. Pick up. Enjoy.</small></div></div>
            <div className="hero-spark">✳</div>
          </div>
        </div>
      </section>

      <section className="content-section search-section">
        <div className="search-box"><Search size={20}/><input aria-label="Search meals and vendors" value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search meals, vendors, or cravings…"/><kbd>⌘ K</kbd></div>
        <div className="location-chip"><MapPin size={16}/><span>MIU Campus</span><span className="location-chevron">⌄</span></div>
      </section>

      <section className="content-section category-section">
        <div className="section-heading"><div><span className="section-kicker">WHAT ARE YOU IN THE MOOD FOR?</span><h2>Find your kind of food</h2></div><Link href="/explore" className="text-link">See all <ArrowRight size={16}/></Link></div>
        <div className="category-row">
          {categories.map(({name,icon:Icon})=><button key={name} onClick={()=>{setActiveCategory(name);document.getElementById("meals")?.scrollIntoView({behavior:"smooth"})}} className="category-item"><span className="category-icon"><Icon size={21}/></span><span>{name}</span></button>)}
        </div>
      </section>

      <section className="content-section vendors-section">
        <div className="section-heading"><div><span className="section-kicker">THE CAMPUS HOTSPOTS</span><h2>Popular on campus</h2><p className="section-description">The spots students keep coming back to.</p></div><Link href="/explore" className="text-link">All vendors <ArrowRight size={16}/></Link></div>
        <div className="vendor-grid">{catalogLoading ? <p className="empty-results">Loading campus vendors…</p> : catalogError ? <p className="empty-results">We could not load campus vendors. Please try again shortly.</p> : vendors.map((vendor)=><Link href={`/vendors/${vendor.slug}`} className="vendor-card" key={vendor.slug}><div className="vendor-photo" style={{backgroundImage:`url("${vendor.image}")`}}><span className="vendor-tag">{vendor.tag}</span><FavoriteButton itemKey={`vendor:${vendor.slug}`} itemType="vendor" name={vendor.name} vendorSlug={vendor.slug} imageUrl={vendor.image} /></div><div className="vendor-info"><div><h3>{vendor.name}</h3><p>{vendor.type}</p></div><span className="vendor-rating"><Star size={14} fill="currentColor"/> {vendor.rating}</span></div><div className="vendor-meta"><span><Clock3 size={14}/>{vendor.time}</span><span>Pickup available</span></div></Link>)}</div>
      </section>

      <section className="content-section meals-section" id="meals">
        <div className="section-heading"><div><span className="section-kicker">A LITTLE SOMETHING DELICIOUS</span><h2>Cravings worth ordering</h2><p className="section-description">Good food. Great mood. No long queues.</p></div><Link href="/explore" className="text-link">View menu <ArrowRight size={16}/></Link></div>
        <div className="filter-row"><button className={activeCategory==="All"?"filter-active":"filter"} onClick={()=>setActiveCategory("All")}>All meals</button>{categories.slice(0,4).map(c=><button key={c.name} className={activeCategory===c.name?"filter-active":"filter"} onClick={()=>setActiveCategory(c.name)}>{c.name}</button>)}</div>
        <div className="meal-grid">{catalogLoading ? <p className="empty-results">Loading available meals…</p> : filteredMeals.map(meal=><article className="meal-card" key={meal.id}><div className="meal-photo" style={{backgroundImage:`url("${meal.image}")`}}><span className="meal-badge">{meal.badge}</span><FavoriteButton itemKey={`meal:${meal.id}`} itemType="meal" name={meal.name} vendorName={meal.vendor} vendorSlug={meal.vendorSlug} price={meal.price} imageUrl={meal.image} /></div><div className="meal-info"><p className="meal-vendor">{meal.vendor}</p><h3>{meal.name}</h3><div className="meal-bottom"><strong>{money(meal.price)}</strong><Link href={`/vendors/${meal.vendorSlug}`} className="add-button" aria-label={`View ${meal.name}`}><Plus size={18}/></Link></div></div></article>)}</div>
        {!catalogLoading&&!catalogError&&filteredMeals.length===0&&<div className="empty-results">No meals found. Try another search or category.</div>}{catalogError&&!catalogLoading&&<div className="empty-results">We could not load meals. Please try again shortly.</div>}
      </section>

      <section className="content-section promo-section"><div className="promo-card"><div><span className="promo-kicker">YOUR NEXT FAVOURITE IS WAITING</span><h2>Good food is closer<br/>than you think.</h2><p>Explore campus vendors and make your next break count.</p><Link href="/explore" className="promo-button">Find your next meal <ArrowRight size={17}/></Link></div><div className="promo-art"><div className="promo-circle"/><span className="promo-star">✳</span><span className="promo-word">YUM.</span></div></div></section>

      <footer className="site-footer"><div className="footer-top"><Link href="/" className="brand">cravio<span>.</span></Link><p>Campus food, without the fuss.</p><div className="footer-links">{authReady && currentUser ? <Link href="/profile">My account</Link> : <><Link href="/login">Sign in</Link><Link href="/signup">Create account</Link></>}<Link href="/explore">Explore</Link><Link href="/help">Help</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></div><div className="footer-bottom"><span>© {2026} Cravio. Made for campus.</span><span>Good food. Better breaks.</span></div></footer>
      <nav className="mobile-nav"><Link href="/" className="mobile-nav-active"><Utensils size={19}/><span>Home</span></Link><Link href="/explore"><Search size={19}/><span>Explore</span></Link><Link href="/favorites"><Heart size={19}/><span>Saved</span></Link><Link href="/cart"><ShoppingBag size={19}/><span>Cart</span></Link></nav>
    </main>
  );
}
