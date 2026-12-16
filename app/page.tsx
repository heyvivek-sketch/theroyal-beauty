import Link from 'next/link';
import { db } from '@/lib/db';
import BeautyHeroSlider from '@/components/BeautyHeroSlider';

export const dynamic = 'force-dynamic';

const fallbackHero='https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1800&q=90';
export default async function Home(){
  const [packages,categories,settingRows,banner]=await Promise.all([
    db.beautyPackage.findMany({where:{active:true},take:5,orderBy:[{sortOrder:'asc'},{id:'asc'}]}),
    db.category.findMany({
      where:{active:true,services:{some:{active:true}}},
      take:4,
      orderBy:{sortOrder:'asc'},
      include:{services:{where:{active:true},take:1,select:{image:true}}}
    }),
    db.siteSetting.findMany(),
    db.banner.findMany({where:{active:true},orderBy:{sortOrder:'asc'}})
  ]);
  const settings=Object.fromEntries(settingRows.map(x=>[x.key,x.value]));
  const brand=settings.business_name||'The Royal Beauty';
  const city=settings.business_city||'Delhi-NCR';
  const hours=settings.opening_hours||'9:00 AM – 7:30 PM';
  const heroSlides = banner.filter(b => b.showDesktop || b.showMobile).map(b => ({
    id: b.id,
    image: b.desktopImage || b.image || b.mobileImage || fallbackHero,
    desktopImage: b.desktopImage || b.image || fallbackHero,
    mobileImage: b.mobileImage || b.image || b.desktopImage || fallbackHero,
    showDesktop: b.showDesktop,
    showMobile: b.showMobile,
    link: b.link || '/booking'
  }));
  const phone=settings.phone||settings.business_phone||'+91 77038 29192';
  const promo=settings.promo_text||'₹100 OFF on Any Beauty Service | Code: BEAUTY100 | Minimum Service Value: ₹1,299';
  const packageFallback='https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85';

  return (
    <main className="beauty-home">
      <BeautyHeroSlider slides={heroSlides} />

      <section className="beauty-rating-strip"><div className="container"><span>Excellent</span><span className="beauty-stars">★★★★★</span><b>4.9 Out Of 5</b><span>Based On 2000+ Google Review</span></div></section>

      <section className="beauty-section beauty-categories">
        <div className="container">
          <div className="beauty-section-heading"><div className="beauty-script-kicker">Exclusive royal offers</div><h2>Our Beauty Packages</h2><p>Premium beauty combinations at special prices, delivered to your home.</p></div>
          <div className="home-package-grid">
            {packages.map(p=><article className="home-package-card" key={p.id}>
              <Link className="home-package-photo" href="/packages" aria-label={`Explore ${p.name}`}>
                <img src={p.image||packageFallback} alt={p.name} loading="lazy" decoding="async"/>
                <span>{p.packageType}</span>
              </Link>
              <div className="home-package-info">
                <div className="eyebrow">{p.tagline||'A royal beauty experience'}</div>
                <h3>{p.name}</h3>
                <div className="home-package-bottom">
                  <strong>₹{p.price.toLocaleString('en-IN')}</strong>
                  <Link href="/packages" className="home-package-link">Explore <span>→</span></Link>
                </div>
              </div>
            </article>)}
          </div>
          <div className="beauty-center"><Link href="/packages" className="beauty-view-all">VIEW ALL PACKAGES <span>→</span></Link></div>

          <div className="home-service-categories">
            <div className="beauty-section-heading home-service-heading">
              <div className="beauty-script-kicker">Explore our services</div>
              <h2>Popular Categories</h2>
            </div>
            <div className="home-service-grid">
              {categories.map(category=>{
                const image=category.image?.trim()||category.services[0]?.image||packageFallback;
                return <Link className="home-service-tile" href={'/services?category='+category.slug} key={category.id}>
                  <img src={image} alt={category.name} loading="lazy" decoding="async"/>
                  <span className="home-service-shade"/>
                  <span className="home-service-name">{category.name}</span>
                  <span className="home-service-action">Explore <b>→</b></span>
                </Link>;
              })}
            </div>
          </div>

          <div className="beauty-center home-all-services"><Link href="/services" className="beauty-view-all">SEE ALL SERVICES <span>→</span></Link></div>
        </div>
      </section>

      <section className="beauty-how">
        <div className="container">
          <div className="beauty-section-heading center"><div className="beauty-script-kicker">Easy booking</div><h2>How It Works</h2></div>
          <div className="beauty-how-grid">
            {[
              ['service','Select Your Service','Choose your beauty services or browse our services page.'],
              ['time','Choose A Time & Date','Choose a convenient date and time for your appointment.'],
              ['home','We Will Come To You','Sit back and relax. Our professional comes to your doorstep.']
            ].map(([icon,title,text])=>(
              <div className="beauty-how-card" key={title}>
                <div className="beauty-how-icon" aria-hidden="true">
                  {icon==='service' ? (
                    <svg viewBox="0 0 48 48" fill="none"><path d="M14 19h20l-2 19H16l-2-19Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/><path d="M19 19v-3a5 5 0 0 1 10 0v3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/><path d="M24 25v7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>
                  ) : icon==='time' ? (
                    <svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="14" stroke="currentColor" strokeWidth="2.2"/><path d="M24 16v9l6 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  ) : (
                    <svg viewBox="0 0 48 48" fill="none"><path d="M24 35s-11-6.8-11-15a6.2 6.2 0 0 1 11-3.7A6.2 6.2 0 0 1 35 20c0 8.2-11 15-11 15Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/></svg>
                  )}
                </div>
                <div className="beauty-how-content">
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>



      <section className="beauty-trust"><div className="container beauty-trust-grid">
        <div className="beauty-trust-stat"><div className="beauty-trust-number">{settings.review_count||'1,300+'}</div><div>Customer Reviews</div></div>
        <div className="beauty-trust-icon">☆</div>
        <div className="beauty-trust-stat"><div className="beauty-trust-number">{settings.services_completed||'20,000+'}</div><div>Services Completed</div></div>
        <div className="beauty-trust-icon">♕</div>
        <div className="beauty-trust-stat"><div className="beauty-trust-number">{settings.average_rating||'4.7+'}</div><div>Average Rating</div></div>
      </div></section>

      <section className="beauty-faq"><div className="container">
        <div className="beauty-section-heading"><div className="beauty-script-kicker">Need to know?</div><h2>Frequently Asked Question</h2></div>
        {[
          ['Why Choose Salon At Home Services?','Enjoy professional beauty care in the comfort of your home without travel, waiting rooms or salon queues.'],
          ['Which locations do you serve?','We currently focus on '+city+'. Available service areas and pincodes are managed by our team.'],
          ['What are your appointment timings?','Appointments are available every day during '+hours+'.'],
          ['How can I book a service?','Choose a service, select your date and time, add your details and confirm your booking online.']
        ].map(([q,a])=><details className="beauty-faq-item" key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}
      </div></section>

      <section className="beauty-contact-cta"><div className="container"><div><div className="beauty-script-kicker">Ready when you are</div><h2>Feel beautiful. Stay comfortable.</h2><p>Book professional beauty services at home across {city}.</p></div><div className="beauty-cta-actions"><a className="beauty-call-btn" href={'tel:'+phone.replace(/[^0-9+]/g,'')}>CALL US</a><Link className="beauty-book-btn light" href="/booking">BOOK NOW <span>›</span></Link></div></div></section>
    </main>
  );
}
