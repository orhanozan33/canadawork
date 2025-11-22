-- AlterTable
ALTER TABLE "Service" ADD COLUMN "fields_schema" JSONB;

-- CreateTable
CREATE TABLE "form_schema_history" (
    "id" TEXT NOT NULL,
    "service_id" TEXT NOT NULL,
    "snapshot" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "form_schema_history_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "form_schema_history_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE
);



