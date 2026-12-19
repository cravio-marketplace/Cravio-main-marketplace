"use client";

import { useState } from "react";
import { Clock3, MapPin } from "lucide-react";
import styles from "./landing-hero-interaction.module.css";

const moments = [
  { label: "Discover", eyebrow: "FIND YOUR NEXT BITE", title: <>GOOD<br/>FOOD.</>, footerLeft: "EXPLORE", footerRight: "YOUR CAMPUS", note: "Find campus favourites in one place." },
  { label: "Order", eyebrow: "BEAT THE LUNCH RUSH", title: <>ORDER<br/>AHEAD.</>, footerLeft: "CHOOSE", footerRight: "CHECK OUT", note: "Place your order before the queue builds." },
  { label: "Pickup", eyebrow: "YOUR BREAK, RECLAIMED", title: <>PICK UP.<br/>MOVE ON.</>, footerLeft: "COLLECT", footerRight: "ENJOY MORE", note: "Collect directly from your chosen vendor." },
];

export default function LandingHeroInteraction() {
  const [active, setActive] = useState(0);
  const moment = moments[active];

  return (
    <div className={styles.art} aria-label="Explore how Cravio works">
      <div className={styles.orbit + " " + styles.orbitOne}/>
      <div className={styles.orbit + " " + styles.orbitTwo}/>
      <div className={styles.ticket} key={active}>
        <div className={styles.ticketTop}>
          <span>{moment.eyebrow}</span>
          <img src="/brand/cravio-icon.png" alt="Cravio mark" width="34" height="34"/>
        </div>
        <div className={styles.ticketFood}>
          <span className={styles.foodSun}>✳</span>
          <strong>{moment.title}</strong>
        </div>
        <p className={styles.note} aria-live="polite">{moment.note}</p>
        <div className={styles.rule}/>
        <div className={styles.ticketBottom}><span>{moment.footerLeft}</span><span>{moment.footerRight}</span></div>
      </div>
      <div className={styles.sticker + " " + styles.pickup}><Clock3 size={15}/><span>Ready when you are</span></div>
      <div className={styles.sticker + " " + styles.campus}><MapPin size={15}/><span>Made for campus</span></div>
      <div className={styles.tabs} role="group" aria-label="See how Cravio works">
        {moments.map((item,index)=>(
          <button key={item.label} type="button" onClick={()=>setActive(index)} aria-pressed={active===index} className={active===index?styles.activeTab:""}>
            <span>0{index+1}</span>{item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
