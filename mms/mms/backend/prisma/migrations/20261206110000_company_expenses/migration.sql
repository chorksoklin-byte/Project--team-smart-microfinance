CREATE TYPE "CompanyExpenseCategory" AS ENUM (
    'OFFICE_RENT',
    'ELECTRICITY_INTERNET',
    'TRANSPORTATION',
    'IT_SOFTWARE',
    'OTHER',
    'EMPLOYEE_SALARIES'
);

CREATE TABLE "CompanyExpense" (
    "id" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "category" "CompanyExpenseCategory" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "updatedById" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompanyExpense_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CompanyExpense_month_category_key" ON "CompanyExpense"("month", "category");
CREATE INDEX "CompanyExpense_month_idx" ON "CompanyExpense"("month");
