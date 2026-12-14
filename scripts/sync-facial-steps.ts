import { PrismaClient } from "@prisma/client";
import catalog from "../prisma/royal-beauty-catalog.json";

const db = new PrismaClient();

async function main() {
  const facialServices = catalog.services.filter(service => service.category === "facial");
  for (const service of facialServices) {
    await db.service.updateMany({
      where: { slug: service.slug },
      data: { steps: service.steps },
    });
  }
  console.log(`Synced source-listed facial step metadata for ${facialServices.length} services.`);
}

main()
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
