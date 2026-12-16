import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Public catalogue is intentionally uncached so image URL edits in the admin
// panel appear immediately on the booking and service pages.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const services = await db.service.findMany({
    where: { active: true, category: { active: true } },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      price: true,
      duration: true,
      steps: true,
      image: true,
      sortOrder: true,
      categoryId: true,
      category: { select: { id: true, name: true, slug: true, sortOrder: true } },
    },
    orderBy: [
      { category: { sortOrder: "asc" } },
      { sortOrder: "asc" },
      { name: "asc" },
    ],
  });

  return NextResponse.json(services, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
