'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'trb_royal_loyalty_popup_seen';

export default function RoyalLoyaltyPopup(){
  const [visible,setVisible]=useState(false);

  useEffect(()=>{
    try {
      if (window.sessionStorage.getItem(STORAGE_KEY)) return;
      const timer=window.setTimeout(()=>setVisible(true),1100);
      return ()=>window.clearTimeout(timer);
    } catch {
      const timer=window.setTimeout(()=>setVisible(true),1100);
      return ()=>window.clearTimeout(timer);
    }
  },[]);

  useEffect(()=>{
    if(!visible) return;
    const onKeyDown=(event:KeyboardEvent)=>{
      if(event.key==='Escape') closePopup();
    };
    document.addEventListener('keydown',onKeyDown);
    document.body.style.overflow='hidden';
    return ()=>{
      document.removeEventListener('keydown',onKeyDown);
      document.body.style.overflow='';
    };
  },[visible]);

  function closePopup(){
    try { window.sessionStorage.setItem(STORAGE_KEY,'1'); } catch {}
    setVisible(false);
  }

  if(!visible) return null;

  return (
    <div className="royal-loyalty-overlay" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget) closePopup();}}>
      <section className="royal-loyalty-modal" role="dialog" aria-modal="true" aria-labelledby="royal-loyalty-title" aria-describedby="royal-loyalty-description">
        <button className="royal-loyalty-close" type="button" onClick={closePopup} aria-label="Close loyalty reward popup">×</button>
        <div className="royal-loyalty-crown" aria-hidden="true">♕</div>
        <div className="royal-loyalty-eyebrow">A little something for our loyal clients</div>
        <h2 id="royal-loyalty-title">ROYAL LOYALTY REWARD</h2>
        <div className="royal-loyalty-offer">
          <span>BOOK 8 PACKAGES</span>
          <strong>GET 50% OFF</strong>
          <span>ON YOUR 9TH PACKAGE</span>
        </div>
        <p id="royal-loyalty-description" className="royal-loyalty-intro">
          Continue your beauty journey with The Royal Beauty and enjoy exclusive loyalty rewards.
        </p>
        <p className="royal-loyalty-copy">
          Clients who book 1 beauty package every month for 8 consecutive months will receive an exclusive 50% discount on their 9th package.
        </p>
        <div className="royal-loyalty-terms">
          <h3>Terms &amp; Conditions</h3>
          <ul>
            <li>Booking 8 packages over 8 consecutive months is mandatory.</li>
            <li>50% discount is applicable on the 9th eligible package.</li>
          </ul>
        </div>
        <div className="royal-loyalty-signoff">Your Trust, Our Pride. Your Loyalty, Our Reward! <span>✦</span></div>
        <button className="royal-loyalty-cta" type="button" onClick={closePopup}>GOT IT <span>→</span></button>
        <div className="royal-loyalty-brand">THE ROYAL BEAUTY</div>
      </section>
    </div>
  );
}
