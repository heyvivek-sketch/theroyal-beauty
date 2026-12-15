import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import catalog from "./royal-beauty-catalog.json";

const db = new PrismaClient();

// Transcribed from the original THE ROYAL BEAUTY price list.
// A null duration/step count means the source does not specify that field.
const categories = catalog.categories;
const services = catalog.services;

async function main() {
  const categoryIds = new Map<string, number>();

  for (let index = 0; index < categories.length; index++) {
    const category = categories[index];
    const saved = await db.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, sortOrder: index, active: true, image: null },
      create: { name: category.name, slug: category.slug, sortOrder: index, active: true, image: null },
    });
    categoryIds.set(category.slug, saved.id);
  }

  const desiredSlugs = new Set<string>();
  for (let index = 0; index < services.length; index++) {
    const service = services[index];
    const categoryId = categoryIds.get(service.category);
    if (!categoryId) throw new Error(`Missing category ${service.category}`);
    desiredSlugs.add(service.slug);

    await db.service.upsert({
      where: { slug: service.slug },
      update: {
        name: service.name,
        description: "",
        price: service.price,
        duration: service.duration,
        steps: service.steps,
        categoryId,
        image: service.image,
        sortOrder: index,
        active: true,
      },
      create: {
        name: service.name,
        slug: service.slug,
        description: "",
        price: service.price,
        duration: service.duration,
        steps: service.steps,
        categoryId,
        image: service.image,
        sortOrder: index,
        active: true,
      },
    });
  }

  // Soft-disable categories no longer present in the source menu. No category or
  // service rows are deleted, so historical bookings and relations remain intact.
  await db.category.updateMany({
    where: { slug: { notIn: categories.map(category => category.slug) } },
    data: { active: false },
  });

  // Soft-disable obsolete demo records; do not delete services referenced by bookings.
  const existing = await db.service.findMany({ select: { id: true, slug: true } });
  for (const service of existing) {
    if (!desiredSlugs.has(service.slug)) {
      await db.service.update({ where: { id: service.id }, data: { active: false } });
    }
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const normalizedEmail = adminEmail.trim().toLowerCase();
    const existingAdmin = await db.admin.findUnique({ where: { email: normalizedEmail } });
    if (!existingAdmin) {
      await db.admin.create({
        data: {
          name: "The Royal Beauty Admin",
          email: normalizedEmail,
          passwordHash,
          role: "ADMIN",
          active: true,
        },
      });
    }
  }

  const counts = await db.category.findMany({
    where: { slug: { in: categories.map(category => category.slug) } },
    include: { services: { where: { active: true } } },
    orderBy: { sortOrder: "asc" },
  });
  for (const category of counts) {
    console.log(`${category.name}: ${category.services.length} services`);
  }
  console.log(`Catalog sync complete: ${counts.reduce((sum, category) => sum + category.services.length, 0)} active services.`);
}

main()
  .catch(error => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
