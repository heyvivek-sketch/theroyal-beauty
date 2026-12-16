import Link from "next/link";
import { db } from "@/lib/db";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Beauty Packages in Delhi-NCR", description: "Explore exclusive bridal, premium and glow beauty packages by The Royal Beauty. Professional salon care delivered to your home." };

export const dynamic = "force-dynamic";
const fallback = "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85";
const money = (n:number) => "₹" + n.toLocaleString("en-IN");

export default async function PackagesPage() {
  const [packages, settings] = await Promise.all([
    db.beautyPackage.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    db.siteSetting.findMany({ where: { key: { in: ["business_name", "whatsapp_url"] } } }),
  ]);
  const config = Object.fromEntries(settings.map(x => [x.key, x.value]));
  const brand = config.business_name || "The Royal Beauty";
  const whatsapp = config.whatsapp_url || "";
  return <main className="section royal-packages"><div className="container">
    <div className="eyebrow">THE ROYAL BEAUTY · EXCLUSIVE OFFERS</div>
    <h1 className="royal-packages-title">Beauty Packages</h1>
    <p className="royal-packages-intro">Thoughtfully curated beauty experiences, delivered to your doorstep.</p>
    {packages.length === 0 ? <p className="muted">Packages will be available soon.</p> : <div className="royal-package-grid">
      {packages.map(p => {
        const message = encodeURIComponent("Hello " + brand + ", I would like to book the " + p.name + " for " + money(p.price) + ".");
        const bookingUrl = whatsapp ? whatsapp + (whatsapp.includes("?") ? "&" : "?") + "text=" + message : "/contact";
        return <article className="royal-package-card" key={p.id}>
          <div className="royal-package-top">
            <div className="royal-package-image"><img src={p.image || fallback} alt={p.name} loading="lazy" decoding="async"/><span>{p.packageType}</span></div>
            <div className="royal-package-summary">
              <div className="eyebrow">{p.tagline || "A royal beauty experience"}</div>
              <h2>{p.name}</h2>
              <p>{p.description}</p>
              <div className="royal-package-price-mobile">
                <strong>{money(p.price)}</strong><span>Actual value <s>{money(p.actualValue)}</s></span>
              </div>
              <a className="btn royal-package-cta" href={bookingUrl} target={whatsapp ? "_blank" : undefined} rel={whatsapp ? "noopener noreferrer" : undefined}>Book this package <span>→</span></a>
            </div>
          </div>
          <div className="royal-package-content">
            <ul>{p.includes.map((item,i)=><li key={i}>{item}</li>)}</ul>
            {p.freebie && <div className="royal-package-freebie">🎁 {p.freebie}</div>}
            <div className="royal-package-pricing"><span>Actual value <s>{money(p.actualValue)}</s></span><strong>{money(p.price)} <small>Only</small></strong></div>
          </div>
        </article>;
      })}
    </div>}
  </div></main>;
}
