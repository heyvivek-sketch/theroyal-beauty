
import { db } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AddToCartButton from '@/components/AddToCartButton';
import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://theroyalbeauty.vercel.app';

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params;
  const service=await db.service.findUnique({where:{slug},include:{category:true}});
  if(!service || !service.active) return {title:'Service not found',robots:{index:false,follow:false}};
  const description=service.description?.trim() || 'Book '+service.name+' at home in Delhi-NCR with The Royal Beauty. View service details, transparent pricing and convenient online booking.';
  return {
    title:service.name+' at Home in Delhi-NCR',
    description,
    alternates:{canonical:'/services/'+service.slug},
    openGraph:{type:'website',title:service.name+' at Home | The Royal Beauty',description,url:SITE_URL+'/services/'+service.slug,images:service.image?[{url:service.image,alt:service.name}]:undefined},
  };
}

export default async function Detail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const s = await db.service.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!s) return notFound();

  const image = s.image ?? undefined;

  return (
    <main className="section">
      <div className="container grid2">
        <div className="card">
          {image && (
            <div className="card-img">
              <img src={image} alt={s.name} />
            </div>
          )}

          <div className="meta">{s.category.name}</div>
          <h1>{s.name}</h1>

          {s.description && (
            <p className="muted">{s.description}</p>
          )}

          <div className="price">
            ₹{s.price.toLocaleString('en-IN')}
          </div>

          <p className="meta">
            {s.duration
              ? `Approx. ${s.duration} minutes`
              : 'Duration not listed'}
            {s.steps ? ` · ${s.steps} steps` : ''}
            {' · At-home service'}
          </p>

          <div className="detail-actions">
            <AddToCartButton
              service={{
                id: s.id,
                name: s.name,
                price: s.price,
                duration: s.duration,
                image,
              }}
            />

            <Link
              className="btn"
              href={`/booking?service=${s.id}`}
            >
              Book this service
            </Link>
          </div>
        </div>

        <div>
          <div className="eyebrow">Your appointment</div>
          <h2>Professional care, at your doorstep.</h2>

          <ul className="muted" style={{ lineHeight: 2 }}>
            <li>Professional at-home service</li>
            <li>Convenient date and time selection</li>
            <li>Transparent pricing</li>
            <li>Customer support</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
