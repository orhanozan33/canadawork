CREATE TYPE "CategoryGroup" AS ENUM ('TEMIZLIK', 'TADILAT', 'NAKLIYAT', 'TAMIR', 'OZEL_DERS', 'ORGANIZASYON', 'DIGER');

ALTER TABLE "ServiceCategory"
  ADD COLUMN "categoryGroup" "CategoryGroup" DEFAULT 'DIGER';

