import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://theroyalbeauty.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, packages, posts] = await Promise.all([
    db.service.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } }),
    db.beautyPackage.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } }),
    db.blogPost.findMany({ where: { status: "PUBLISHED", publishedAt: { not: null } }, select: { slug: true, updatedAt: true, publishedAt: true } }),
  ]);
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: SITE_URL + "/services", lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: SITE_URL + "/packages", lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: SITE_URL + "/blog", lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: SITE_URL + "/contact", lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: SITE_URL + "/terms", lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
  return [
    ...staticPages,
    ...services.map(x => ({ url: SITE_URL + "/services/" + x.slug, lastModified: x.updatedAt, changeFrequency: "monthly" as const, priority: 0.75 })),
    ...packages.map(x => ({ url: SITE_URL + "/packages/" + x.slug, lastModified: x.updatedAt, changeFrequency: "monthly" as const, priority: 0.75 })),
    ...posts.map(x => ({ url: SITE_URL + "/blog/" + x.slug, lastModified: x.updatedAt, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
