import Link from 'next/link';
import { db } from '@/lib/db';
import AddToCartButton from '@/components/AddToCartButton';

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
      <main className="section royal-all-categories">
        <div className="container">
          <div className="eyebrow">THE ROYAL BEAUTY · EXPLORE</div>
          <h1>Explore All Beauty Categories</h1>
          <p className="muted">Choose a category to view its available services, prices and details.</p>
          <div className="royal-category-grid">
            {categories.map(category=>{
              const image=category.image?.trim()||category.services[0]?.image||fallbackCategoryImages[category.slug]||fallbackCategoryImages.facial;
              return <Link className="royal-category-tile" href={`/services?category=${category.slug}`} key={category.id}>
                <img src={image} alt={category.name}/>
                <span className="royal-category-shade"/>
                <span className="royal-category-title">{category.name}</span>
                <span className="royal-category-count">{category.services.length ? 'Explore services' : 'View category'} <b>→</b></span>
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
    <main className="section royal-category-services">
      <div className="container">
        <div className="eyebrow">THE ROYAL BEAUTY · SERVICE MENU</div>
        <div className="royal-category-page-head">
          <div><h1>{category.name}</h1><p className="muted">Explore available {category.name.toLowerCase()} services, prices and durations.</p></div>
          <Link href="/services" className="royal-back-categories">← All Categories</Link>
        </div>
        {services.length===0 ? <p className="muted">No active services are available in this category yet.</p> : (
          <div className="cards">
            {services.map(s=>{
              const image=s.image??undefined;
              return <article className="card service-list-card" key={s.id}>
                <Link href={`/services/${s.slug}`} className="service-card-link">
                  {image&&<div className="card-img"><img src={image} alt={s.name}/></div>}
                  <div className="meta">{s.category.name}</div>
                  <h3>{s.name}</h3>
                  {s.description&&<p className="muted">{s.description}</p>}
                  <div className="service-bottom"><div><div className="price">₹{s.price.toLocaleString('en-IN')}</div><div className="meta">{s.duration?`${s.duration} mins`:'Duration not listed'}{s.steps?` · ${s.steps} steps`:''} · At home</div></div><span className="service-arrow" aria-hidden="true">→</span></div>
                </Link>
                <AddToCartButton service={{id:s.id,name:s.name,price:s.price,duration:s.duration,image}}/>
              </article>;
            })}
          </div>
        )}
      </div>
    </main>
  );
}
