import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
const clean = (v: unknown, max = 20000) => String(v ?? "").trim().slice(0, max);

export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await db.blogPost.findMany({ orderBy: [{ updatedAt: "desc" }] }));
}
export async function POST(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const d = await req.json();
  const title = clean(d.title, 180), slug = slugify(clean(d.slug || d.title, 180));
  const content = clean(d.content, 100000);
  if (!title || !slug || !content) return NextResponse.json({ error: "Title and content are required." }, { status: 400 });
  const status = d.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  const publishedAt = status === "PUBLISHED" ? (d.publishedAt ? new Date(d.publishedAt) : new Date()) : null;
  const post = await db.blogPost.create({ data: { title, slug, content, excerpt: clean(d.excerpt, 500), coverImage: clean(d.coverImage, 2000) || null, seoTitle: clean(d.seoTitle, 180) || null, seoDescription: clean(d.seoDescription, 320) || null, status, publishedAt } });
  return NextResponse.json(post, { status: 201 });
}
export async function PATCH(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const d = await req.json(), id = Number(d.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Valid post ID required." }, { status: 400 });
  const data: any = {};
  if ("title" in d) data.title = clean(d.title, 180);
  if ("slug" in d) data.slug = slugify(clean(d.slug, 180));
  if ("content" in d) data.content = clean(d.content, 100000);
  if ("excerpt" in d) data.excerpt = clean(d.excerpt, 500);
  if ("coverImage" in d) data.coverImage = clean(d.coverImage, 2000) || null;
  if ("seoTitle" in d) data.seoTitle = clean(d.seoTitle, 180) || null;
  if ("seoDescription" in d) data.seoDescription = clean(d.seoDescription, 320) || null;
  if ("status" in d) {
    data.status = d.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
    data.publishedAt = data.status === "PUBLISHED" ? (d.publishedAt ? new Date(d.publishedAt) : new Date()) : null;
  }
  const post = await db.blogPost.update({ where: { id }, data });
  return NextResponse.json(post);
}
export async function DELETE(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Valid post ID required." }, { status: 400 });
  await db.blogPost.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
