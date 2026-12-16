-- Add separate desktop and mobile hero artwork controls.
-- Existing banners retain their previous image on both device types.
ALTER TABLE "Banner" ADD COLUMN IF NOT EXISTS "desktopImage" TEXT;
ALTER TABLE "Banner" ADD COLUMN IF NOT EXISTS "mobileImage" TEXT;
ALTER TABLE "Banner" ADD COLUMN IF NOT EXISTS "showDesktop" BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE "Banner" ADD COLUMN IF NOT EXISTS "showMobile" BOOLEAN NOT NULL DEFAULT TRUE;

UPDATE "Banner"
SET "desktopImage" = COALESCE("desktopImage", "image"),
    "mobileImage" = COALESCE("mobileImage", "image")
WHERE "desktopImage" IS NULL OR "mobileImage" IS NULL;
