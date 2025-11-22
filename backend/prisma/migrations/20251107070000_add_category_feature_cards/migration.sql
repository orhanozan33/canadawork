-- CreateEnum
CREATE TYPE "CategoryFeatureCardType" AS ENUM ('POPULAR', 'LIST');

-- CreateTable
CREATE TABLE "CategoryFeatureCard" (
    "id" TEXT NOT NULL,
    "categoryGroup" "CategoryGroup" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "cardType" "CategoryFeatureCardType" NOT NULL DEFAULT 'POPULAR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CategoryFeatureCard_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CategoryFeatureCard_categoryGroup_cardType_order_idx" ON "CategoryFeatureCard"("categoryGroup", "cardType", "order");

-- CreateIndex
CREATE UNIQUE INDEX "CategoryFeatureCard_categoryGroup_cardType_title_key" ON "CategoryFeatureCard"("categoryGroup", "cardType", "title");

