import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(await db.banner.findMany({ orderBy: { sortOrder: 'asc' } }));
}

export async function POST(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  const desktopImage = String(b.desktopImage || '').trim() || null;
  const mobileImage = String(b.mobileImage || '').trim() || null;
  const showDesktop = Boolean(b.showDesktop);
  const showMobile = Boolean(b.showMobile);
  if (!showDesktop && !showMobile) return NextResponse.json({ error: 'Select Desktop, Mobile or both.' }, { status: 400 });
  if ((showDesktop && !desktopImage) || (showMobile && !mobileImage)) return NextResponse.json({ error: 'Add an image for every selected device.' }, { status: 400 });
  return NextResponse.json(await db.banner.create({ data: {
    title: '', subtitle: null, image: desktopImage || mobileImage,
    desktopImage, mobileImage, showDesktop, showMobile,
    link: String(b.link || '/booking'), sortOrder: Number(b.sortOrder || 0)
  }}));
}

export async function PATCH(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  const data: any = {};
  if (b.title !== undefined) data.title = String(b.title);
  if (b.subtitle !== undefined) data.subtitle = b.subtitle || null;
  if (b.desktopImage !== undefined) data.desktopImage = String(b.desktopImage || '').trim() || null;
  if (b.mobileImage !== undefined) data.mobileImage = String(b.mobileImage || '').trim() || null;
  if (b.showDesktop !== undefined) data.showDesktop = Boolean(b.showDesktop);
  if (b.showMobile !== undefined) data.showMobile = Boolean(b.showMobile);
  if (b.desktopImage !== undefined || b.mobileImage !== undefined) {
    const desktop = b.desktopImage !== undefined ? (String(b.desktopImage || '').trim() || null) : undefined;
    const mobile = b.mobileImage !== undefined ? (String(b.mobileImage || '').trim() || null) : undefined;
    data.image = desktop || mobile || null;
  }
  if (b.link !== undefined) data.link = b.link || null;
  if (b.sortOrder !== undefined) data.sortOrder = Number(b.sortOrder || 0);
  if (b.active !== undefined) data.active = Boolean(b.active);
  const current = await db.banner.findUnique({ where: { id: Number(b.id) } });
  if (!current) return NextResponse.json({ error: 'Banner not found.' }, { status: 404 });
  const showDesktop = data.showDesktop ?? current.showDesktop;
  const showMobile = data.showMobile ?? current.showMobile;
  const desktopImage = data.desktopImage !== undefined ? data.desktopImage : (current.desktopImage || current.image);
  const mobileImage = data.mobileImage !== undefined ? data.mobileImage : (current.mobileImage || current.image);
  if (!showDesktop && !showMobile) return NextResponse.json({ error: 'Select Desktop, Mobile or both.' }, { status: 400 });
  if ((showDesktop && !desktopImage) || (showMobile && !mobileImage)) return NextResponse.json({ error: 'Add an image for every selected device.' }, { status: 400 });
  return NextResponse.json(await db.banner.update({ where: { id: Number(b.id) }, data }));
}
