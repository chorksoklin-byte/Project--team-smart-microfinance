# MMS - Microfinance Management System (starter, Phase 1)
Non-deposit-taking MFI, Phnom Penh. **All data is sample/illustrative. Rates, fees, capital and provisioning values are configurable (SystemSetting) and must be confirmed with current NBC rules. This software does not by itself make the company compliant.**

## Run (Node 20.6+ and Docker)
1. Start Docker Desktop, then run `docker compose up -d` from this folder. The database is published on port 5433 to avoid conflicts with a local PostgreSQL server on the default port.
2. Backend: `cd backend && npm install && npx prisma migrate dev && npm run seed && npm run dev`
3. Frontend: `cd frontend && npm install && npm run dev` then open http://localhost:5173
4. Tests: `cd backend && npm test`

For an existing database, run `npx prisma migrate deploy` from `backend`, then `npx prisma generate` and restart the backend before using the latest features.

Demo logins (password `Demo@12345`): manager@demo.mms, officer@demo.mms, cashier@demo.mms, admin@demo.mms

## Staff access and company spending
Customers can sign up immediately. Manager signups require super-admin approval in **Access requests**. Accountant signups can be approved or rejected by a manager in **Requests** (or by a super-admin in **Access requests**). Accountants submit monthly company spending updates for manager review; approved totals are published on the dashboard. Accountants can also access the risk dashboard. Company spending entries are stored in USD and displayed using the dashboard currency toggle.

## Workflow
Officer creates loan (POST /api/loans, affordability checked) -> Manager approves (not own loan; approval limit enforced) -> Cashier disburses (schedule generated) -> record payments (interest first, then principal) -> dashboard updates.

## Implemented
bcrypt auth + JWT, rate-limited login, customer self-sign-up with linked, editable profiles and uploadable profile photos, super-admin-approved manager signups and manager/super-admin-approved accountant signups, customer-only loan applications using the manager-configured annual rate and manager review, owner-scoped loan/monthly-finance tracking, repayment previews with monthly equivalents and total interest, customer dashboard repayment actions with next-installment amounts and outstanding balances, printable demo repayment receipts and repayment history, required customer receipt uploads (PNG/JPEG/WebP/PDF, 2 MB max) attached to demo repayment records and available to authorized staff, manager loan review, customer registration timestamps, loan disbursement and repayment history with interest tracking, manager payment recording with amount, method, transaction reference, and payment date, manager-managed payment instructions and QR, customer repayment actions that immediately update the ledger in demo mode (no real payment gateway or money transfer; uploaded proof is not verified), in-app customer contact/feedback with manager replies, accountant-submitted and manager-approved monthly company spending, accountant risk dashboard, role-restricted staff/customer dashboards, RBAC, zod validation, audit log, customers (consent, Cambodian phone), loan calculator (declining/flat) + tests, affordability, maker-checker, disbursement, repayments, EN/KM and USD/KHR toggles.
## Not yet built
Loan application form UI, collateral, a full risk register, finance/ledger/statements, full expense accounting, employees, assets/reserves, reports + CSV/PDF, settings UI, field encryption, DB-level audit immutability trigger, backup scripts, refresh tokens.
