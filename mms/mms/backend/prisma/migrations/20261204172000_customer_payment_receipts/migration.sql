ALTER TABLE "Payment"
ADD COLUMN "receiptFile" BYTEA,
ADD COLUMN "receiptMimeType" TEXT;
