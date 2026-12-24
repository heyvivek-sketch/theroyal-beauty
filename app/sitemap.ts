import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://theroyalbeauty.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const services = await db.service.findMany({
    where: { active: true },
    select: { slug: true, updatedAt: true },
  });

  // The sitemap must remain buildable if the BlogPost migration has not
  // yet been applied to the production database. Blog routes still require
  // the migration before they can serve blog content.
  let posts: Array<{ slug: string; updatedAt: Date }> = [];
  try {
    posts = await db.blogPost.findMany({
      where: { status: "PUBLISHED", publishedAt: { not: null, lte: now } },
      select: { slug: true, updatedAt: true },
    });
  } catch (error) {
    if (
      !(error instanceof Prisma.PrismaClientKnownRequestError) ||
      error.code !== "P2021"
    ) {
      throw error;
    }
    console.warn("BlogPost table is missing; blog URLs are temporarily omitted from sitemap. Apply pending Prisma migrations.");
  }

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
    ...posts.map(x => ({ url: SITE_URL + "/blog/" + x.slug, lastModified: x.updatedAt, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
