"use client";

import { useState } from "react";
import { Clock3, MapPin } from "lucide-react";

const moments = [
  { label: "Discover", eyebrow: "FIND YOUR NEXT BITE", title: <>GOOD<br />FOOD.</>, footerLeft: "EXPLORE", footerRight: "YOUR CAMPUS", note: "Find campus favourites in one place." },
  { label: "Order", eyebrow: "BEAT THE LUNCH RUSH", title: <>ORDER<br />AHEAD.</>, footerLeft: "CHOOSE", footerRight: "CHECK OUT", note: "Place your order before the queue builds." },
  { label: "Pickup", eyebrow: "YOUR BREAK, RECLAIMED", title: <>PICK UP.<br />MOVE ON.</>, footerLeft: "COLLECT", footerRight: "ENJOY MORE", note: "Collect directly from your chosen vendor." },
];

export default function LandingHeroInteraction() {
  const [active, setActive] = useState(0);
  const moment = moments[active];

  return (
    <div className="landing-art" aria-label="Explore how Cravio works">
      <div className="landing-art-orbit landing-art-orbit-one" aria-hidden="true" />
      <div className="landing-art-orbit landing-art-orbit-two" aria-hidden="true" />
      <div className="landing-art-glow" aria-hidden="true" />
      <div className="landing-art-ticket" key={active}>
        <div className="landing-art-ticket-top">
          <span>{moment.eyebrow}</span>
          <img src="/brand/cravio-icon.png" alt="Cravio" width="36" height="36" />
        </div>
        <div className="landing-art-ticket-food">
          <span className="landing-art-sun" aria-hidden="true">✳</span>
          <strong>{moment.title}</strong>
        </div>
        <p className="landing-art-note" aria-live="polite">{moment.note}</p>
        <div className="landing-art-rule" />
        <div className="landing-art-ticket-bottom"><span>{moment.footerLeft}</span><span>{moment.footerRight}</span></div>
      </div>
      <div className="landing-art-sticker landing-art-pickup"><Clock3 size={16} /><span>Ready when you are</span></div>
      <div className="landing-art-sticker landing-art-campus"><MapPin size={16} /><span>Made for campus</span></div>
      <div className="landing-art-tabs" role="group" aria-label="See how Cravio works">
        {moments.map((item, index) => (
          <button key={item.label} type="button" onClick={() => setActive(index)} aria-pressed={active === index} className={active === index ? "is-active" : ""}>
            <span>0{index + 1}</span>{item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
