import type { MetadataRoute } from 'next';
import { db } from '@/lib/db';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://theroyalbeauty.vercel.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services=await db.service.findMany({where:{active:true},select:{slug:true,updatedAt:true}});
  const staticPages:MetadataRoute.Sitemap=[
    {url:SITE_URL,lastModified:new Date(),changeFrequency:'weekly',priority:1},
    {url:SITE_URL+'/services',lastModified:new Date(),changeFrequency:'weekly',priority:0.9},
    {url:SITE_URL+'/packages',lastModified:new Date(),changeFrequency:'weekly',priority:0.85},
    {url:SITE_URL+'/contact',lastModified:new Date(),changeFrequency:'monthly',priority:0.5},
    {url:SITE_URL+'/terms',lastModified:new Date(),changeFrequency:'yearly',priority:0.2},
  ];
  return [...staticPages,...services.map(service=>({url:SITE_URL+'/services/'+service.slug,lastModified:service.updatedAt,changeFrequency:'monthly' as const,priority:0.75}))];
}
