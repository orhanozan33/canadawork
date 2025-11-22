-- AlterTable
ALTER TABLE "QuoteRequest" ADD COLUMN     "serviceRequestId" TEXT;

-- CreateIndex
CREATE INDEX "QuoteRequest_serviceRequestId_idx" ON "QuoteRequest"("serviceRequestId");

-- AddForeignKey
ALTER TABLE "QuoteRequest" ADD CONSTRAINT "QuoteRequest_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
