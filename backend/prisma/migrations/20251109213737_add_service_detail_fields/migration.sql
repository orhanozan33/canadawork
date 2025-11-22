-- AlterTable
ALTER TABLE "Service" ADD COLUMN     "detailUrl" TEXT,
ADD COLUMN     "estimatedCostMaxCad" DOUBLE PRECISION,
ADD COLUMN     "estimatedCostMinCad" DOUBLE PRECISION,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "QuotePrice" (
    "id" TEXT NOT NULL,
    "serviceSlug" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'CAD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuotePrice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "QuotePrice_serviceSlug_idx" ON "QuotePrice"("serviceSlug");
