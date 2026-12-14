-- Apply once to the production Supabase database after confirming the project connection.
-- Safe to re-run: adds a nullable metadata column and updates only facial step counts.
ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "steps" INTEGER;

UPDATE "Service" SET "steps" = 6 WHERE "slug" IN ('korean-facial', 'red-wine-facial', 'vedic-line-moroccan-argan-oil-facial');
UPDATE "Service" SET "steps" = 7 WHERE "slug" IN ('aroma-magic-bridal', 'o3-shine-glow-facial');
UPDATE "Service" SET "steps" = 4 WHERE "slug" IN ('lotus-white-glow-facial', 'lotus-radiant-pearl-facial', 'o3-anti-aging-facial', 'o3-whitening-brightening-facial', 'vlcc-insta-glow');
UPDATE "Service" SET "steps" = 5 WHERE "slug" IN ('sara-gold-facial', 'vlcc-anti-tan-facial', 'vlcc-fruit-facial', 'vlcc-skin-tightening-facial');
