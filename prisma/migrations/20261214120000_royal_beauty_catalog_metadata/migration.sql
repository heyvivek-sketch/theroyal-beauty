-- Source price-list metadata. Safe to apply to existing databases.
-- No rows are dropped or rewritten by this migration.
ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "steps" INTEGER;
ALTER TABLE "Service" ALTER COLUMN "duration" DROP NOT NULL;
