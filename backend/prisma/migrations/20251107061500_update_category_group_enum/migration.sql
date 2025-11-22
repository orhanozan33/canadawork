-- Ensure legacy values map to the new enum variants
UPDATE "ServiceCategory" SET "categoryGroup" = 'TEMIZLIK' WHERE "categoryGroup"::text IN ('Temizlik', 'temizlik');
UPDATE "ServiceCategory" SET "categoryGroup" = 'TADILAT' WHERE "categoryGroup"::text IN ('Tadilat', 'tadilat');
UPDATE "ServiceCategory" SET "categoryGroup" = 'NAKLIYAT' WHERE "categoryGroup"::text IN ('Nakliyat', 'nakliyat', 'Nakliye');
UPDATE "ServiceCategory" SET "categoryGroup" = 'TAMIR' WHERE "categoryGroup"::text IN ('Tamir', 'tamir', 'Onarım');
UPDATE "ServiceCategory" SET "categoryGroup" = 'OZEL_DERS' WHERE "categoryGroup"::text IN ('Özel Ders', 'özel ders', 'Ozel Ders', 'ozel ders');
UPDATE "ServiceCategory" SET "categoryGroup" = 'ORGANIZASYON' WHERE "categoryGroup"::text IN ('Organizasyon', 'organizasyon');
UPDATE "ServiceCategory" SET "categoryGroup" = 'DIGER' WHERE "categoryGroup" IS NULL OR TRIM("categoryGroup"::text) = '';

-- Change column type to Prisma enum and add default
ALTER TABLE "ServiceCategory"
  ALTER COLUMN "categoryGroup" TYPE "CategoryGroup" USING "categoryGroup"::"CategoryGroup";

ALTER TABLE "ServiceCategory"
  ALTER COLUMN "categoryGroup" SET DEFAULT 'DIGER';

