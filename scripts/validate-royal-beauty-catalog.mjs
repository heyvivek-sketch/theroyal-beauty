import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(here, "../prisma/royal-beauty-catalog.json"), "utf8"));
const expected = {
  facial: 18,
  "face-wax": 6,
  threading: 6,
  "honey-wax": 15,
  "rica-wax": 14,
  "mani-pedi": 3,
  pedicure: 3,
  manicure: 3,
  raaga: 8,
  bleach: 8,
  massage: 6,
  polishing: 2,
};
const counts = Object.fromEntries(Object.keys(expected).map(slug => [
  slug,
  catalog.services.filter(service => service.category === slug).length,
]));
const errors = [];
if (catalog.categories.length !== 12) errors.push(`Expected 12 categories; found ${catalog.categories.length}.`);
if (catalog.services.length !== 92) errors.push(`Expected 92 services; found ${catalog.services.length}.`);
for (const [slug, count] of Object.entries(expected)) {
  if (counts[slug] !== count) errors.push(`${slug}: expected ${count}, found ${counts[slug]}.`);
}

const categorySlugs = catalog.categories.map(category => category.slug);
if (new Set(categorySlugs).size !== categorySlugs.length) errors.push("Duplicate category slugs found.");
const slugs = catalog.services.map(service => service.slug);
if (new Set(slugs).size !== slugs.length) errors.push("Duplicate service slugs found.");
for (const service of catalog.services) {
  if (!categorySlugs.includes(service.category)) errors.push(`Unknown category for ${service.name}: ${service.category}`);
}
const missingDurations = catalog.services.filter(service => service.duration === null).length;
if (missingDurations !== 12) errors.push(`Expected 12 services without source-listed durations; found ${missingDurations}.`);
const imagePaths = catalog.services.map(service => service.image);
if (new Set(imagePaths).size !== imagePaths.length) errors.push("Each service must use its own image asset; duplicate image paths found.");

for (const service of catalog.services) {
  if (!service.name || !service.slug || !Number.isInteger(service.price) || service.price < 0) {
    errors.push(`Invalid required service data: ${JSON.stringify(service)}`);
  }
  if (service.duration !== null && (!Number.isInteger(service.duration) || service.duration <= 0)) {
    errors.push(`Invalid duration for ${service.name}.`);
  }
  if (service.duration === null && !["face-wax", "threading"].includes(service.category)) {
    errors.push(`Duration is missing for ${service.name}, although the source price list provides durations for this category.`);
  }
  if (["face-wax", "threading"].includes(service.category) && service.duration !== null) {
    errors.push(`Duration must remain unspecified for ${service.name}; the source price list does not list one.`);
  }
  if (!service.image || !fs.existsSync(path.join(here, "../public", service.image.replace(/^\//, "")))) {
    errors.push(`Missing service image for ${service.name}: ${service.image}`);
  }
}
console.log("Royal Beauty source catalog category counts:");
for (const category of catalog.categories) console.log(`- ${category.name}: ${counts[category.slug]}`);
console.log(`Total: ${catalog.services.length} services`);
console.log(`Services without source-listed durations: ${catalog.services.filter(service => service.duration === null).length}`);
if (errors.length) {
  console.error("\nValidation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log("Catalog validation passed.");
