"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Clock3, MapPin, Search, ShoppingBag } from "lucide-react";

const slides = [
  { label: "Discover", eyebrow: "YOUR CAMPUS, IN ONE PLACE", headline: "Find your\nnext favourite.", detail: "Browse food spots and menus around campus.", icon: Search, step: "01" },
  { label: "Order", eyebrow: "BEAT THE LUNCH RUSH", headline: "Your order.\nYour timing.", detail: "Order ahead and spend less time waiting.", icon: ShoppingBag, step: "02" },
  { label: "Pickup", eyebrow: "YOUR BREAK, RECLAIMED", headline: "Pick up.\nMove on.", detail: "Collect directly from your chosen vendor.", icon: Check, step: "03" },
];

export default function LandingHeroInteraction() {
  const [active, setActive] = useState(0);
  const slide = slides[active];
  const Icon = slide.icon;

  return (
    <div className="landing-showcase" aria-label="How Cravio works">
      <div className="landing-showcase-top">
        <span><i /> THE CRAVIO EXPERIENCE</span>
        <span className="landing-showcase-campus"><MapPin size={13} /> MADE FOR CAMPUS</span>
      </div>
      <div className="landing-showcase-card" key={active}>
        <div className="landing-showcase-card-head">
          <img src="/brand/cravio-icon.png" alt="" />
          <span>GOOD FOOD. BETTER BREAKS.</span>
          <span className="landing-showcase-index">{slide.step} / 03</span>
        </div>
        <div className="landing-showcase-main">
          <div className="landing-showcase-icon"><Icon size={25} strokeWidth={1.8} /></div>
          <span className="landing-showcase-eyebrow">{slide.eyebrow}</span>
          <h2>{slide.headline.split("\n").map((line, i) => <span key={i}>{line}</span>)}</h2>
          <p>{slide.detail}</p>
        </div>
        <div className="landing-showcase-card-foot">
          <span>MADE FOR YOUR DAY</span><ArrowUpRight size={19} />
        </div>
      </div>
      <div className="landing-showcase-bottom">
        <div className="landing-showcase-tabs" role="group" aria-label="Explore the Cravio experience">
          {slides.map((item, index) => (
            <button key={item.label} type="button" onClick={() => setActive(index)} aria-pressed={active === index} className={active === index ? "active" : ""}>
              <span>{item.step}</span>{item.label}
            </button>
          ))}
        </div>
        <div className="landing-showcase-time"><Clock3 size={15} /> YOUR BREAK, YOUR WAY</div>
      </div>
    </div>
  );
}
