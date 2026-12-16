import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// The service catalogue changes infrequently; cache it briefly at the edge.
// This endpoint is also used by the cart to refresh authoritative prices.
export const revalidate = 60;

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
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
