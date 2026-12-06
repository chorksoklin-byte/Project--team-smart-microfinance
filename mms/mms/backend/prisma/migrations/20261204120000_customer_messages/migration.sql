CREATE TYPE "CustomerMessageType" AS ENUM ('CONTACT', 'FEEDBACK');
CREATE TYPE "CustomerMessageStatus" AS ENUM ('OPEN', 'RESPONDED');

CREATE TABLE "CustomerMessage" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "type" "CustomerMessageType" NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" "CustomerMessageStatus" NOT NULL DEFAULT 'OPEN',
    "managerReply" TEXT,
    "repliedById" TEXT,
    "repliedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomerMessage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CustomerMessage_customerId_createdAt_idx" ON "CustomerMessage"("customerId", "createdAt");
CREATE INDEX "CustomerMessage_status_createdAt_idx" ON "CustomerMessage"("status", "createdAt");

ALTER TABLE "CustomerMessage" ADD CONSTRAINT "CustomerMessage_customerId_fkey"
FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CustomerMessage" ADD CONSTRAINT "CustomerMessage_repliedById_fkey"
FOREIGN KEY ("repliedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
