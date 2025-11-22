-- AlterTable
ALTER TABLE "Offer" ALTER COLUMN "currency" SET DEFAULT 'CAD';

-- AlterTable
ALTER TABLE "PaymentIntent" ALTER COLUMN "currency" SET DEFAULT 'CAD';

-- CreateTable
CREATE TABLE "ServicePriceByProvince" (
    "id" TEXT NOT NULL,
    "serviceSlug" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "basePrice" DECIMAL(10,2) NOT NULL,
    "minPrice" DECIMAL(10,2),
    "maxPrice" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'CAD',
    "field_config" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServicePriceByProvince_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ServicePriceByProvince_serviceSlug_province_isActive_idx" ON "ServicePriceByProvince"("serviceSlug", "province", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "ServicePriceByProvince_serviceSlug_province_key" ON "ServicePriceByProvince"("serviceSlug", "province");
