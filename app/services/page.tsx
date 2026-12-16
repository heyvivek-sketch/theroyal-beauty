import Link from 'next/link';
import { db } from '@/lib/db';
import AddToCartButton from '@/components/AddToCartButton';
import styles from './ServiceCatalog.module.css';

export const dynamic = 'force-dynamic';

const fallbackCategoryImages: Record<string,string> = {
  facial:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85',
  waxing:'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=85',
  'face-wax':'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=85',
  threading:'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85',
  bleach:'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=1200&q=85',
  massage:'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=85',
  polishing:'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=1200&q=85',
  'honey-wax':'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=85',
  'rica-wax':'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=85',
  'mani-pedi':'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=85',
};

export default async function Services({searchParams}:{searchParams:Promise<{category?:string}>}) {
  const p=await searchParams;
  if (!p.category) {
    const categories=await db.category.findMany({
      where:{active:true,services:{some:{active:true}}},
      orderBy:{sortOrder:'asc'},
      include:{services:{where:{active:true},take:1,select:{image:true}}},
    });
    return (
      <main className={'section '+styles.catalog}>
        <div className="container">
          <div className="eyebrow">THE ROYAL BEAUTY · EXPLORE</div>
          <h1 className={styles.pageTitle}>Explore All Beauty Categories</h1>
          <p className={styles.intro}>Choose a category to view its available services, prices and details.</p>
          <div className={styles.categoryGrid}>
            {categories.map(category=>{
              const image=category.image?.trim()||category.services[0]?.image||fallbackCategoryImages[category.slug]||fallbackCategoryImages.facial;
              return <Link className={styles.categoryTile} href={'/services?category='+category.slug} key={category.id}>
                <img src={image} alt={category.name} loading="lazy" decoding="async"/>
                <span className={styles.categoryShade}/>
                <span className={styles.categoryTitle}>{category.name}</span>
                <span className={styles.categoryAction}>Explore services <b>→</b></span>
              </Link>;
            })}
          </div>
        </div>
      </main>
    );
  }

  const [category,services]=await Promise.all([
    db.category.findFirst({where:{slug:p.category,active:true}}),
    db.service.findMany({
      where:{active:true,category:{slug:p.category,active:true}},
      include:{category:true},
      orderBy:[{sortOrder:'asc'},{name:'asc'}],
    }),
  ]);
  if(!category) return <main className="section"><div className="container"><h1>Category not found</h1><p className="muted">This category may be unavailable right now.</p><Link className="beauty-view-all" href="/services">SEE ALL CATEGORIES →</Link></div></main>;

  return (
    <main className={'section '+styles.catalog}>
      <div className="container">
        <div className="eyebrow">THE ROYAL BEAUTY · SERVICE MENU</div>
        <div className={styles.pageHead}>
          <div><h1 className={styles.pageTitle}>{category.name}</h1><p className={styles.intro}>Explore available {category.name.toLowerCase()} services, prices and durations.</p></div>
          <Link href="/services" className={styles.backLink}>← All Categories</Link>
        </div>
        {services.length===0 ? <p className="muted">No active services are available in this category yet.</p> : (
          <div className={styles.serviceList}>
            {services.map(s=>{
              const storedImage=s.image?.trim();
              const image=storedImage && !storedImage.toLowerCase().endsWith('.svg') ? storedImage : fallbackCategoryImages[s.category.slug] || fallbackCategoryImages.facial;
              return <article className={styles.serviceCard} key={s.id}>
                <div className={styles.serviceTop}>
                  <Link href={'/services/'+s.slug} className={styles.serviceImage}>
                    {image ? <img src={image} alt={s.name} loading="lazy" decoding="async"/> : <span className={styles.imageFallback}>THE ROYAL BEAUTY</span>}
                  </Link>
                  <div className={styles.serviceMain}>
                    <div className={styles.serviceCategory}>{s.category.name}</div>
                    <Link href={'/services/'+s.slug} className={styles.serviceName}><h2>{s.name}</h2></Link>
                    <div className={styles.serviceMeta}>
                      <strong>₹{s.price.toLocaleString('en-IN')}</strong>
                      <span className={styles.duration}><span aria-hidden="true">◷</span> {s.duration ? s.duration+' mins' : 'Duration not listed'}</span>
                    </div>
                    <AddToCartButton service={{id:s.id,name:s.name,price:s.price,duration:s.duration,image}}/>
                  </div>
                </div>
                {s.description?.trim() && <div className={styles.serviceDescription}><span className={styles.descriptionDot}/> <p>{s.description}</p></div>}
                <div className={styles.serviceFooter}>
                  <Link href={'/services/'+s.slug}>More info <span aria-hidden="true">→</span></Link>
                  <span>At-home beauty service</span>
                </div>
              </article>;
            })}
          </div>
        )}
      </div>
    </main>
  );
}
