/*
  Warnings:

  - A unique constraint covering the columns `[trackingCode]` on the table `QuoteRequest` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `trackingCode` to the `QuoteRequest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "QuoteRequest" ADD COLUMN     "trackingCode" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "QuoteRequest_trackingCode_key" ON "QuoteRequest"("trackingCode");
