import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ArrowRight, ArrowUpRight, Check, Smartphone, Store, Utensils } from "lucide-react";
import InstallAppButton from "@/components/install-app-button";
import LandingHeroInteraction from "@/components/landing-hero-interaction";
import CustomerHome from "@/components/customer-home";

const steps = [
  { number: "01", title: "Find your next favourite", body: "See what is cooking around your campus, all in one place." },
  { number: "02", title: "Order before the rush", body: "Choose your meal, place your order, and keep your break moving." },
  { number: "03", title: "Pick up. Get on with it.", body: "Collect directly from the vendor. No delivery guesswork, no long queue." },
];

export default async function Home() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const accountType = String(user.user_metadata?.account_type || "").toLowerCase();
    if (accountType === "vendor") redirect("/vendor/dashboard");
    if (accountType === "admin" || accountType === "super_admin") redirect("/admin");
    return <CustomerHome displayName={String(user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "there")} />;
  }

  return (
    <main className="cravio-landing">
      <header className="landing-header">
        <div className="landing-header-inner">
          <Link href="/" aria-label="Cravio home" className="landing-logo"><img src="/brand/logo-primary.png" alt="Cravio" /></Link>
          <nav className="landing-nav" aria-label="Main navigation">
            <a href="#how-it-works">How it works</a>
            <a href="#for-campus">For your campus</a>
            <a href="#install">Get the app</a>
          </nav>
          <div className="landing-header-actions">
            <Link href="/login" className="landing-login">Sign in</Link>
            <Link href="/explore" className="landing-header-cta">Explore food <ArrowUpRight size={16}/></Link>
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-grid">
          <div className="landing-hero-copy">
            <div className="landing-eyebrow"><span/> THE CAMPUS FOOD MARKETPLACE</div>
            <h1>Campus life is busy.<br/><em>Eating well</em> shouldn’t be.</h1>
            <p className="landing-hero-lede">Your favourite campus food spots, one easy place to find them. Order ahead, skip the rush, and make your break yours again.</p>
            <div className="landing-hero-actions">
              <Link href="/explore" className="landing-primary-button">Find something good <ArrowRight size={18}/></Link>
              <a href="#choose-your-side" className="landing-secondary-button">I’m here to sign in</a>
            </div>
            <div className="landing-proof"><span className="proof-mark"><Check size={15}/></span><span>Made for campus routines, built around pickup.</span></div>
          </div>
          <LandingHeroInteraction />
        </div>
        <div className="landing-marquee"><span>FIND YOUR FOOD</span><i>✳</i><span>SKIP THE QUEUE</span><i>✳</i><span>MAKE YOUR BREAK COUNT</span><i>✳</i><span>FIND YOUR FOOD</span></div>
      </section>

      <section className="landing-choice-section" id="choose-your-side">
        <div className="landing-section-intro"><span className="landing-kicker">WELCOME TO CRAVIO</span><h2>Good to have you here.<br/><em>What brings you in?</em></h2><p>Choose your space and we’ll take you straight where you need to go.</p></div>
        <div className="landing-role-grid">
          <article className="role-card role-customer">
            <div className="role-card-top"><span className="role-icon"><Utensils size={22}/></span><span className="role-number">01 / CUSTOMER</span><img src="/brand/cravio-icon.png" alt="" width={25} height={25} style={{objectFit:"contain",opacity:.8}} /></div>
            <div className="role-card-content"><h3>Here for the food?</h3><p>Find meals from campus vendors, order ahead, and pick up when it suits your day.</p><ul><li><Check size={15}/> Discover campus menus</li><li><Check size={15}/> Order for pickup</li><li><Check size={15}/> Keep your break moving</li></ul></div>
            <div className="role-card-actions"><Link href="/login" className="role-button role-button-dark">Sign in as a student / staff <ArrowRight size={17}/></Link><Link href="/signup" className="role-text-link">New to Cravio? Create a customer account <ArrowUpRight size={15}/></Link></div>
            <span className="role-card-decoration">yum.</span>
          </article>
          <article className="role-card role-vendor">
            <div className="role-card-top"><span className="role-icon"><Store size={22}/></span><span className="role-number">02 / VENDOR</span><img src="/brand/cravio-icon.png" alt="" width={25} height={25} style={{objectFit:"contain",opacity:.8}} /></div>
            <div className="role-card-content"><h3>Here to serve up?</h3><p>Manage your menu, receive campus orders, and keep your business moving.</p><ul><li><Check size={15}/> Manage your food and drinks</li><li><Check size={15}/> Receive and track orders</li><li><Check size={15}/> Reach more campus customers</li></ul></div>
            <div className="role-card-actions"><a href="/vendor/login" className="role-button role-button-orange">Sign in as a vendor <ArrowRight size={17}/></a><a href="/vendor/signup" className="role-text-link">Want to join as a vendor? Apply here <ArrowUpRight size={15}/></a></div>
            <span className="role-card-decoration vendor-decoration">serve.</span>
          </article>
        </div>
        <p className="landing-role-note">One Cravio. Two dedicated spaces. Your account and permissions stay in the right place.</p>
      </section>

      <section className="landing-how-section" id="how-it-works">
        <div className="landing-how-heading"><div><span className="landing-kicker">LESS WAITING, MORE LIVING</span><h2>Your break, <em>back in your hands.</em></h2></div><p>Campus food should fit around your day, not take it over.</p></div>
        <div className="landing-steps">{steps.map((step)=><article className="landing-step" key={step.number}><span className="step-number">{step.number}</span><div className="step-line"/><h3>{step.title}</h3><p>{step.body}</p></article>)}</div>
      </section>

      <section className="landing-campus-section" id="for-campus">
        <div className="campus-panel"><div className="campus-panel-copy"><span className="landing-kicker">BUILT AROUND REAL CAMPUS LIFE</span><h2>From lecture break<br/>to last-minute cravings.</h2><p>Cravio brings students, staff, and campus food vendors into one simple pickup experience. Less friction for everyone. More time for what matters.</p><Link href="/explore" className="campus-link">Explore the marketplace <ArrowUpRight size={17}/></Link></div><div className="campus-panel-art"><div className="campus-ring"/><div className="campus-stamp"><img src="/brand/logo-primary.png" alt="Cravio" width={132} height={44} style={{width:132,height:"auto",objectFit:"contain"}}/><strong>GOOD<br/>FOOD<br/>ON THE<br/>GO.</strong><small>MADE FOR CAMPUS</small></div><span className="campus-art-star">✳</span><span className="campus-art-dot"/></div></div>
      </section>

      <section className="landing-install-section" id="install">
        <div className="install-icon-wrap"><Smartphone size={27}/></div>
        <div className="install-copy"><span className="landing-kicker">TAKE CRAVIO WITH YOU</span><h2>Your campus food spot, one tap away.</h2><p>Install Cravio from your browser to add it to your home screen. It opens like an app, without taking up space like one.</p></div>
        <InstallAppButton />
      </section>

      <footer className="landing-footer"><div className="landing-footer-top"><Link href="/" className="landing-logo"><img src="/brand/logo-with-tagline.png" alt="Cravio, campus food made easy"/></Link><p>Campus food, without the fuss.</p><div className="landing-footer-links"><Link href="/explore">Explore</Link><Link href="/help">Help</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><a href="mailto:craviomarketplace@gmail.com">Contact</a></div></div><div className="landing-footer-bottom"><span>© 2026 Cravio. Made for campus.</span><span>Good food. Better breaks.</span></div></footer>
    </main>
  );
}
