ALTER TABLE "Payment" ADD COLUMN "transactionReference" TEXT;

CREATE UNIQUE INDEX "Payment_transactionReference_key"
ON "Payment"("transactionReference");
