import Link from 'next/link';
import { db } from '@/lib/db';
import BeautyHeroSlider from '@/components/BeautyHeroSlider';
import AddToCartButton from '@/components/AddToCartButton';

export const dynamic = 'force-dynamic';

const fallbackHero='https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1800&q=90';
export default async function Home(){
  const [cats,services,settingRows,banner]=await Promise.all([
    db.category.findMany({where:{active:true},take:100,orderBy:{sortOrder:'asc'},include:{services:{where:{active:true},take:1,orderBy:{sortOrder:'asc'},select:{image:true}}}}),
    db.service.findMany({where:{active:true},take:6,orderBy:{sortOrder:'asc'},include:{category:true}}),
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
  // Keep category artwork independent from service artwork. If old DB rows share
  // the same category image, use a category-specific fallback instead of repeating it.
  const categoryFallbackImages: Record<string, string> = {
    facial: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=85',
    waxing: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1400&q=85',
    'face-wax': 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1400&q=85',
    threading: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1400&q=85',
    makeup: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1400&q=85',
    'mani-pedi': 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1400&q=85',
    pedicure: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=1400&q=85',
    manicure: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1400&q=85',
    raaga: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=85',
    bleach: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=1400&q=85',
    massage: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1400&q=85',
    polishing: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=1400&q=85',
    'honey-wax': 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1400&q=85',
    'rica-wax': 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1400&q=85',
  };
  const usedCategoryImages = new Set<string>();
  const categories = cats.slice(0, 6).map(c => {
    const storedImage = c.image?.trim();
    const image = storedImage && !usedCategoryImages.has(storedImage)
      ? storedImage
      : categoryFallbackImages[c.slug] || fallbackHero;
    usedCategoryImages.add(image);
    return { name: c.name, slug: c.slug, image, href: '/services?category=' + c.slug };
  });

  return (
    <main className="beauty-home">
      <BeautyHeroSlider slides={heroSlides} />

      <section className="beauty-rating-strip"><div className="container"><span>Excellent</span><span className="beauty-stars">★★★★★</span><b>4.9 Out Of 5</b><span>Based On 2000+ Google Review</span></div></section>

      <section className="beauty-section beauty-categories">
        <div className="container">
          <div className="beauty-section-heading"><div className="beauty-script-kicker">Our services</div><h2>Beauty Services At Home</h2></div>
          <div className="beauty-category-list">
            {categories.map(c=><Link className="beauty-category-card" href={c.href} key={c.slug}><img src={c.image} alt={c.name} loading="lazy" decoding="async"/><div className="beauty-category-overlay"/><h3>{c.name}</h3></Link>)}
          </div>
          <Link href="/services" className="beauty-view-all">VIEW ALL SERVICES <span>→</span></Link>
          <Link href="/packages" className="beauty-view-all">EXPLORE BEAUTY PACKAGES <span>→</span></Link>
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

      <section className="beauty-services">
        <div className="container">
          <div className="beauty-section-heading"><div className="beauty-script-kicker">Popular picks</div><h2>Our Popular Services</h2></div>
          <div className="beauty-service-grid">
             {services.map(s=>{const storedImage=s.image?.trim();const image=storedImage&&!storedImage.toLowerCase().endsWith('.svg')?storedImage:categoryFallbackImages[s.category.slug]||fallbackHero;return <article className="beauty-service-card" key={s.id}><Link href={'/services/'+s.slug}><img src={image} alt={s.name} loading="lazy" decoding="async"/><div className="beauty-service-body"><h3>{s.name}</h3><p>{s.description||'Professional beauty service at your doorstep.'}</p><div><b>₹{s.price.toLocaleString('en-IN')}</b><span>{s.duration ? `${s.duration} mins` : 'Duration not listed'}</span></div></div></Link><AddToCartButton service={{id:s.id,name:s.name,price:s.price,duration:s.duration,image}}/></article>})}
          </div>
          <div className="beauty-center"><Link href="/services" className="beauty-view-all">VIEW ALL SERVICES <span>→</span></Link></div>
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
