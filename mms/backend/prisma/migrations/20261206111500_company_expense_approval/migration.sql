CREATE TYPE "CompanyExpenseRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "CompanyExpenseRequest" (
    "id" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "pendingMonth" TEXT,
    "submittedById" TEXT NOT NULL,
    "reviewedById" TEXT,
    "status" "CompanyExpenseRequestStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompanyExpenseRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CompanyExpenseRequestItem" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "category" "CompanyExpenseCategory" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,

    CONSTRAINT "CompanyExpenseRequestItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CompanyExpenseRequest_pendingMonth_key" ON "CompanyExpenseRequest"("pendingMonth");
CREATE INDEX "CompanyExpenseRequest_month_status_createdAt_idx" ON "CompanyExpenseRequest"("month", "status", "createdAt");
CREATE UNIQUE INDEX "CompanyExpenseRequestItem_requestId_category_key" ON "CompanyExpenseRequestItem"("requestId", "category");

ALTER TABLE "CompanyExpenseRequest"
ADD CONSTRAINT "CompanyExpenseRequest_submittedById_fkey"
FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "CompanyExpenseRequest"
ADD CONSTRAINT "CompanyExpenseRequest_reviewedById_fkey"
FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "CompanyExpenseRequestItem"
ADD CONSTRAINT "CompanyExpenseRequestItem_requestId_fkey"
FOREIGN KEY ("requestId") REFERENCES "CompanyExpenseRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
