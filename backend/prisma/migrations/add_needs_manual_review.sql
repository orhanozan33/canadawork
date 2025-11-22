-- Add needsManualReview column to Translation table
ALTER TABLE "Translation" 
ADD COLUMN IF NOT EXISTS "needsManualReview" BOOLEAN NOT NULL DEFAULT false;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS "Translation_needsManualReview_idx" ON "Translation"("needsManualReview");

