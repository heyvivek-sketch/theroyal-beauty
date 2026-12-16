import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await db.beautyPackage.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }));
}
export async function POST(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const d = await req.json();
  const name = String(d.name || "").trim();
  const slug = String(d.slug || "").trim().toLowerCase();
  const packageType = String(d.packageType || "").trim();
  const actualValue = Number(d.actualValue), price = Number(d.price);
  if (!name || !slug || !packageType || !Number.isInteger(actualValue) || !Number.isInteger(price) || actualValue < 0 || price < 0)
    return NextResponse.json({ error: "Name, slug, package type and valid prices are required." }, { status: 400 });
  const item = await db.beautyPackage.create({ data: {
    name, slug, packageType, tagline: String(d.tagline || ""), description: String(d.description || ""),
    includes: Array.isArray(d.includes) ? d.includes.map((x: unknown) => String(x).trim()).filter(Boolean) : String(d.includes || "").split("\n").map((x: string) => x.trim()).filter(Boolean),
    freebie: String(d.freebie || "").trim() || null, actualValue, price, duration: String(d.duration || "").trim() || null, image: String(d.image || "").trim() || null,
    sortOrder: Number(d.sortOrder || 0),
  }});
  return NextResponse.json(item, { status: 201 });
}
export async function PATCH(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const d = await req.json();
  const data: any = {};
  for (const key of ["name","slug","packageType","tagline","description","image","freebie","duration"] as const)
    if (key in d) data[key] = key === "slug" ? String(d[key]).trim().toLowerCase() : (d[key] == null ? null : String(d[key]).trim());
  if ("includes" in d) data.includes = Array.isArray(d.includes) ? d.includes.map((x: unknown) => String(x).trim()).filter(Boolean) : String(d.includes || "").split("\n").map((x: string) => x.trim()).filter(Boolean);
  for (const key of ["actualValue","price","sortOrder"] as const) if (key in d) data[key] = Number(d[key]);
  if ("active" in d) data.active = Boolean(d.active);
  const item = await db.beautyPackage.update({ where: { id: Number(d.id) }, data });
  return NextResponse.json(item);
}
export async function DELETE(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Valid package ID required." }, { status: 400 });
  await db.beautyPackage.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
