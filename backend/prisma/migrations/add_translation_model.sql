-- Create Translation table
CREATE TABLE IF NOT EXISTS "Translation" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "pagePath" TEXT,
    "sourceText" TEXT,
    "isAutoTranslated" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Translation_pkey" PRIMARY KEY ("id")
);

-- Create unique constraint
CREATE UNIQUE INDEX IF NOT EXISTS "Translation_key_language_key" ON "Translation"("key", "language");

-- Create indexes
CREATE INDEX IF NOT EXISTS "Translation_language_priority_idx" ON "Translation"("language", "priority");
CREATE INDEX IF NOT EXISTS "Translation_pagePath_idx" ON "Translation"("pagePath");
CREATE INDEX IF NOT EXISTS "Translation_isAutoTranslated_idx" ON "Translation"("isAutoTranslated");

