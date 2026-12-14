import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// Only sync the facial step-count metadata from the approved menu.
// Do not reseed prices or overwrite admin-managed service fields during deployment.
const facialSteps: Record<string, number> = {
  "korean-facial": 6,
  "red-wine-facial": 6,
  "aroma-magic-bridal": 7,
  "lotus-white-glow-facial": 4,
  "vedic-line-moroccan-argan-oil-facial": 6,
  "sara-gold-facial": 5,
  "lotus-radiant-pearl-facial": 4,
  "o3-anti-aging-facial": 4,
  "o3-shine-glow-facial": 7,
  "o3-whitening-brightening-facial": 4,
  "vlcc-insta-glow": 4,
  "vlcc-anti-tan-facial": 5,
  "vlcc-fruit-facial": 5,
  "vlcc-skin-tightening-facial": 5,
};

async function main() {
  for (const [slug, steps] of Object.entries(facialSteps)) {
    await db.service.updateMany({ where: { slug }, data: { steps } });
  }
  console.log(`Synced facial step metadata for ${Object.keys(facialSteps).length} services.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
