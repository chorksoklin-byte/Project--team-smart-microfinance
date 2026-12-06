process.loadEnvFile?.();
import express from 'express'; import helmet from 'helmet'; import cors from 'cors'; import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken'; import { z } from 'zod'; import Decimal from 'decimal.js';
import { PrismaClient } from '@prisma/client'; import { monthlyEquivalent, schedule } from './loanCalculator.js';
import { imageMimeType, paymentReceiptMimeType } from './uploadValidation.js';
import multer from 'multer'; import { randomUUID } from 'node:crypto';
const db = new PrismaClient(), app = express(), SECRET = process.env.JWT_SECRET;
const imageUpload = multer({ storage: multer.memoryStorage(), limits: { files: 1, fileSize: 2 * 1024 * 1024 } });
app.use(helmet(), cors({ origin: 'http://localhost:5173' }), express.json({ limit: '100kb' }));
const audit = (userId, action, entity, entityId, detail) => db.auditLog.create({ data: { userId, action, entity, entityId, detail } });
const setting = async (k, d) => Number((await db.systemSetting.findUnique({ where: { key: k } }))?.value ?? d);
const fail = (status, message) => Object.assign(new Error(message), { status });
const getCustomerLoanTerms = async () => {
  const [minAmount, maxAmount, maxAnnualRate, defaultAnnualRate, maxInstallmentShare] = await Promise.all([
    setting('loan.minUsd', 500),
    setting('loan.maxUsd', 5000),
    setting('interest.maxAnnualRate', 18),
    setting('interest.defaultAnnualRate', 15),
    setting('affordability.maxInstallmentShare', 0.5)
  ]);
  if (defaultAnnualRate < 0 || defaultAnnualRate > maxAnnualRate) {
    throw fail(500, 'Configured default annual rate exceeds the allowed cap.');
  }
  return { minAmount, maxAmount, maxAnnualRate, defaultAnnualRate, maxInstallmentShare };
};
const wrap = fn => (req, res) => fn(req, res).catch(e => e instanceof z.ZodError ? res.status(400).json({ error: e.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ') }) : (console.error(e), res.status(e.status || 500).json({ error: e.status ? e.message : 'Server error' })));
const parseUpload = (field, fileType) => (req, res, next) => imageUpload.single(field)(req, res, error => {
  if (!error) return next();
  const status = error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
  res.status(status).json({
    error: status === 413 ? 'Uploaded file must be 2 MB or smaller.' : `Invalid ${fileType.toLowerCase()} upload.`
  });
});
const parseImageUpload = field => parseUpload(field, 'Image');
const parseReceiptUpload = field => parseUpload(field, 'Receipt');
const paymentSettingsDto = settings => ({
  provider: settings?.provider || 'ABA PayWay',
  accountName: settings?.accountName || '',
  accountNumber: settings?.accountNumber || '',
  instructions: settings?.instructions || '',
  qrImage: settings?.qrImage ? `data:${settings.qrMimeType};base64,${Buffer.from(settings.qrImage).toString('base64')}` : null,
  updatedAt: settings?.updatedAt || null
});
const recordPayment = async (tx, { loanId, amount, method, userId, transactionReference = null, paidAt, receiptFile = null, receiptMimeType = null }) => {
  await tx.$queryRaw`SELECT 1 FROM "Loan" WHERE "id" = ${loanId} FOR UPDATE`;
  const loan = await tx.loan.findUnique({ where: { id: loanId }, include: { installments: { orderBy: { number: 'asc' } } } });
  if (!loan) throw fail(404, 'Loan not found.');
  if (!['ACTIVE', 'OVERDUE', 'NON_PERFORMING'].includes(loan.status)) throw fail(409, 'Loan is not active.');
  let left = new Decimal(amount), principalPart = new Decimal(0), interestPart = new Decimal(0);
  const updates = [];
  for (const installment of loan.installments) {
    if (left.lte(0) || installment.status === 'PAID') continue;
    const interestOwed = new Decimal(installment.interestDue).minus(installment.interestPaid);
    const interestPaid = Decimal.min(left, interestOwed);
    left = left.minus(interestPaid);
    const principalOwed = new Decimal(installment.principalDue).minus(installment.principalPaid);
    const principalPaid = Decimal.min(left, principalOwed);
    left = left.minus(principalPaid);
    interestPart = interestPart.plus(interestPaid);
    principalPart = principalPart.plus(principalPaid);
    updates.push({
      id: installment.id,
      interestPaid: new Decimal(installment.interestPaid).plus(interestPaid).toFixed(2),
      principalPaid: new Decimal(installment.principalPaid).plus(principalPaid).toFixed(2),
      status: interestPaid.gte(interestOwed) && principalPaid.gte(principalOwed) ? 'PAID' : 'PARTIAL'
    });
  }
  if (left.gt(0)) throw fail(400, `Payment exceeds outstanding balance by ${left.toFixed(2)}.`);
  for (const update of updates) {
    const { id, ...data } = update;
    await tx.installment.update({ where: { id }, data });
  }
  const payment = await tx.payment.create({
    data: {
      receiptNo: `RC-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`,
      loanId,
      amount,
      principalPart: principalPart.toFixed(2),
      interestPart: interestPart.toFixed(2),
      method,
      transactionReference,
      receivedById: userId,
      ...(receiptFile ? { receiptFile, receiptMimeType } : {}),
      ...(paidAt ? { paidAt } : {})
    },
    select: {
      id: true,
      receiptNo: true,
      loanId: true,
      amount: true,
      principalPart: true,
      interestPart: true,
      method: true,
      transactionReference: true,
      receiptMimeType: true,
      paidAt: true
    }
  });
  if (await tx.installment.count({ where: { loanId, status: { not: 'PAID' } } }) === 0) {
    await tx.loan.update({ where: { id: loanId }, data: { status: 'CLOSED' } });
  }
  return payment;
};
const auth = (...roles) => (req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET); } catch { return res.status(401).json({ error: 'Unauthorized' }); }
  if (roles.length && !roles.includes(req.user.role) && req.user.role !== 'SUPER_ADMIN') return res.status(403).json({ error: 'Forbidden for your role' });
  next();
};
const authStaff = () => auth('MANAGER', 'LOAN_OFFICER', 'CASHIER', 'ACCOUNTANT', 'RISK_OFFICER', 'AUDITOR');
const companyExpenseCategories = ['OFFICE_RENT', 'ELECTRICITY_INTERNET', 'TRANSPORTATION', 'IT_SOFTWARE', 'OTHER', 'EMPLOYEE_SALARIES'];
const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must use YYYY-MM format.');
const companyExpenseSubmissionSchema = z.object({
  month: monthSchema,
  expenses: z.array(z.object({
    category: z.enum(companyExpenseCategories),
    amount: z.coerce.number().finite().min(0)
  })).length(companyExpenseCategories.length)
}).superRefine(({ expenses }, context) => {
  if (new Set(expenses.map(expense => expense.category)).size !== companyExpenseCategories.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['expenses'], message: 'Provide each expense category exactly once.' });
  }
});
const custSchema = z.object({ fullNameEn: z.string().min(2), fullNameKm: z.string().optional(), phone: z.string().regex(/^(\+855|0)\d{8,9}$/, 'Use Cambodian format e.g. 012345678'),
  nationalIdLast4: z.string().regex(/^\d{4}$/), district: z.string().optional(), businessName: z.string().min(2), businessType: z.string().min(2),
  monthlyIncomeUsd: z.coerce.number().positive(), monthlyExpenseUsd: z.coerce.number().min(0), householdExpenseUsd: z.coerce.number().min(0).default(0),
  existingDebtPaymentUsd: z.coerce.number().min(0).default(0), consentGiven: z.literal(true, { errorMap: () => ({ message: 'Customer consent is required' }) }) });
const customerProfileUpdateSchema = z.object({
  fullNameEn: z.string().trim().min(2).max(100),
  fullNameKm: z.string().trim().max(100).transform(value => value || null),
  phone: z.string().trim().regex(/^(\+855|0)\d{8,9}$/, 'Use Cambodian format e.g. 012345678'),
  nationalIdLast4: z.string().regex(/^\d{4}$/),
  district: z.string().trim().max(100).transform(value => value || null),
  province: z.string().trim().min(2).max(100),
  businessName: z.string().trim().min(2).max(150),
  businessType: z.string().trim().min(2).max(100),
  monthlyIncomeUsd: z.coerce.number().positive(),
  monthlyExpenseUsd: z.coerce.number().min(0),
  householdExpenseUsd: z.coerce.number().min(0),
  existingDebtPaymentUsd: z.coerce.number().min(0)
});
const customerLoanQuoteSchema = z.object({
  amount: z.coerce.number().positive(),
  termMonths: z.coerce.number().int().min(3).max(36),
  frequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY']).default('MONTHLY')
});
const customerLoanSchema = customerLoanQuoteSchema.extend({
  purpose: z.string().trim().min(3).max(200)
});
const customerLoanQuote = ({ customer, amount, termMonths, annualRate, frequency, maxInstallmentShare }) => {
  const rows = schedule({ principal: amount, annualRate, termMonths, frequency });
  const installment = new Decimal(rows[0].principalDue).plus(rows[0].interestDue);
  const monthlyRepayment = monthlyEquivalent(installment, frequency);
  const disposable = new Decimal(customer.monthlyIncomeUsd)
    .minus(customer.monthlyExpenseUsd)
    .minus(customer.householdExpenseUsd)
    .minus(customer.existingDebtPaymentUsd);
  const totalRepayment = rows.reduce((total, row) => total
    .plus(row.principalDue)
    .plus(row.interestDue), new Decimal(0));
  return {
    rows,
    installment,
    monthlyRepayment,
    totalRepayment,
    totalInterest: totalRepayment.minus(amount),
    disposable,
    affordabilityPass: monthlyRepayment.lte(disposable.mul(maxInstallmentShare))
  };
};
const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform(value => value.toLowerCase()),
  password: z.string().min(12).max(128),
  role: z.enum(['CUSTOMER', 'MANAGER', 'ACCOUNTANT']).default('CUSTOMER')
});
app.post('/api/auth/login', rateLimit({ windowMs: 15 * 60e3, max: 20 }), wrap(async (req, res) => {
  const { email, password } = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
  const u = await db.user.findUnique({ where: { email } });
  if (!u || !(await bcrypt.compare(password, u.passwordHash))) { await audit(null, 'LOGIN_FAILED', 'User', email); throw fail(401, 'Invalid credentials'); }
  if (u.approvalStatus === 'PENDING') throw fail(403, 'Your account is waiting for super-admin approval.');
  if (u.approvalStatus !== 'APPROVED' || !u.isActive) { await audit(null, 'LOGIN_FAILED', 'User', email); throw fail(401, 'Invalid credentials'); }
  await audit(u.id, 'LOGIN', 'User', u.id);
  res.json({ token: jwt.sign({ id: u.id, role: u.role, name: u.fullName }, SECRET, { expiresIn: '8h' }), user: { name: u.fullName, role: u.role } });
}));
app.post('/api/auth/signup', rateLimit({
  windowMs: 15 * 60e3,
  max: 5,
  handler: (_req, res) => res.status(429).json({ error: 'Too many sign-up attempts. Please wait 15 minutes before trying again.' })
}), wrap(async (req, res) => {
  const d = signupSchema.parse(req.body);
  if (await db.user.findUnique({ where: { email: d.email } })) throw fail(409, 'An account with this email already exists.');
  const profile = d.role === 'CUSTOMER' ? custSchema.parse({ ...req.body, fullNameEn: d.fullName }) : null;
  const customerCount = profile ? await db.customer.count() : null;
  const requiresApproval = d.role !== 'CUSTOMER';
  const user = await db.$transaction(async tx => {
    const createdUser = await tx.user.create({ data: {
      email: d.email,
      fullName: d.fullName,
      passwordHash: await bcrypt.hash(d.password, 12),
      role: d.role,
      isActive: !requiresApproval,
      approvalStatus: requiresApproval ? 'PENDING' : 'APPROVED'
    } });
    if (profile) {
      await tx.customer.create({ data: {
        ...profile,
        userId: createdUser.id,
        code: `CUS-${String(customerCount + 1).padStart(6, '0')}`,
        consentDate: new Date()
      } });
    }
    return createdUser;
  });
  await audit(user.id, 'SIGNUP', 'User', user.id, { role: user.role });
  if (requiresApproval) {
    return res.status(202).json({ pendingApproval: true, message: 'Your staff account is waiting for super-admin approval.' });
  }
  res.status(201).json({
    token: jwt.sign({ id: user.id, role: user.role, name: user.fullName }, SECRET, { expiresIn: '8h' }),
    user: { name: user.fullName, role: user.role }
  });
}));
app.get('/api/admin/access-requests', auth('SUPER_ADMIN'), wrap(async (_req, res) => {
  const requests = await db.user.findMany({
    where: { approvalStatus: 'PENDING', role: { in: ['MANAGER', 'ACCOUNTANT'] } },
    select: { id: true, fullName: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: 'asc' }
  });
  res.json(requests);
}));
app.put('/api/admin/access-requests/:id', auth('SUPER_ADMIN'), wrap(async (req, res) => {
  const { decision, approvalLimitUsd } = z.object({
    decision: z.enum(['APPROVED', 'REJECTED']),
    approvalLimitUsd: z.coerce.number().positive().max(9999999999999999).optional()
  }).parse(req.body);
  const user = await db.$transaction(async tx => {
    const request = await tx.user.findFirst({
      where: { id: req.params.id, approvalStatus: 'PENDING', role: { in: ['MANAGER', 'ACCOUNTANT'] } },
      select: { role: true }
    });
    if (!request) throw fail(404, 'Access request not found or already reviewed.');
    if (decision === 'APPROVED' && request.role === 'MANAGER' && approvalLimitUsd === undefined) {
      throw fail(400, 'Set an approval limit for the manager account.');
    }
    const result = await tx.user.updateMany({
      where: { id: req.params.id, approvalStatus: 'PENDING', role: { in: ['MANAGER', 'ACCOUNTANT'] } },
      data: {
        approvalStatus: decision,
        isActive: decision === 'APPROVED',
        ...(decision === 'APPROVED' && request.role === 'MANAGER' ? { approvalLimitUsd: approvalLimitUsd.toFixed(2) } : {})
      }
    });
    if (!result.count) throw fail(404, 'Access request not found or already reviewed.');
    const updatedUser = await tx.user.findUnique({
      where: { id: req.params.id },
      select: { id: true, fullName: true, email: true, role: true, approvalStatus: true, isActive: true }
    });
    await tx.auditLog.create({
      data: { userId: req.user.id, action: `ACCOUNT_${decision}`, entity: 'User', entityId: req.params.id, detail: { role: updatedUser.role } }
    });
    return updatedUser;
  });
  res.json(user);
}));
app.get('/api/manager/accountant-requests', auth('MANAGER'), wrap(async (_req, res) => {
  const requests = await db.user.findMany({
    where: { role: 'ACCOUNTANT', approvalStatus: 'PENDING' },
    select: { id: true, fullName: true, email: true, createdAt: true },
    orderBy: { createdAt: 'asc' }
  });
  res.json(requests);
}));
app.post('/api/manager/accountant-requests/:id/review', auth('MANAGER'), wrap(async (req, res) => {
  const { decision } = z.object({ decision: z.enum(['APPROVED', 'REJECTED']) }).parse(req.body);
  const user = await db.$transaction(async tx => {
    const result = await tx.user.updateMany({
      where: { id: req.params.id, role: 'ACCOUNTANT', approvalStatus: 'PENDING' },
      data: { approvalStatus: decision, isActive: decision === 'APPROVED' }
    });
    if (!result.count) throw fail(404, 'Accountant request not found or already reviewed.');
    const updatedUser = await tx.user.findUnique({
      where: { id: req.params.id },
      select: { id: true, fullName: true, email: true, role: true, approvalStatus: true, isActive: true }
    });
    await tx.auditLog.create({
      data: { userId: req.user.id, action: `ACCOUNTANT_ACCOUNT_${decision}`, entity: 'User', entityId: req.params.id, detail: { role: updatedUser.role } }
    });
    return updatedUser;
  });
  res.json(user);
}));
app.get('/api/customer/dashboard', auth('CUSTOMER'), wrap(async (req, res) => {
  const customer = await db.customer.findUnique({
    where: { userId: req.user.id },
    select: {
      id: true,
      code: true,
      fullNameEn: true,
      fullNameKm: true,
      phone: true,
      nationalIdLast4: true,
      district: true,
      province: true,
      businessName: true,
      businessType: true,
      monthlyIncomeUsd: true,
      monthlyExpenseUsd: true,
      householdExpenseUsd: true,
      existingDebtPaymentUsd: true,
      profileImage: true,
      profileImageMimeType: true,
      user: { select: { email: true } },
      loans: {
        orderBy: { createdAt: 'desc' },
        include: {
          payments: {
            orderBy: { paidAt: 'desc' },
            select: { id: true, receiptNo: true, amount: true, method: true, transactionReference: true, receiptMimeType: true, paidAt: true }
          },
          installments: { orderBy: { number: 'asc' } }
        }
      }
    }
  });
  if (!customer) return res.json({ customer: null, loans: [] });
  const loans = customer.loans.map(loan => {
    const paid = loan.payments.reduce((sum, payment) => sum.plus(payment.amount), new Decimal(0));
    const outstanding = loan.installments.reduce((sum, installment) => sum
      .plus(installment.principalDue).minus(installment.principalPaid)
      .plus(installment.interestDue).minus(installment.interestPaid), new Decimal(0));
    const nextInstallment = loan.installments.find(installment => installment.status !== 'PAID');
    const nextPaymentAmount = nextInstallment
      ? new Decimal(nextInstallment.principalDue).minus(nextInstallment.principalPaid)
        .plus(nextInstallment.interestDue).minus(nextInstallment.interestPaid)
      : null;
    return {
      id: loan.id,
      loanNumber: loan.loanNumber,
      purpose: loan.purpose,
      amount: loan.amount.toFixed(2),
      status: loan.status,
      termMonths: loan.termMonths,
      annualRate: loan.annualRate.toFixed(2),
      frequency: loan.frequency,
      installmentEstimate: loan.installmentEstimate.toFixed(2),
      monthlyRepayment: monthlyEquivalent(loan.installmentEstimate, loan.frequency).toFixed(2),
      totalPaid: paid.toFixed(2),
      outstandingBalance: outstanding.toFixed(2),
      nextPaymentDue: nextInstallment?.dueDate || null,
      nextPaymentAmount: nextPaymentAmount?.toFixed(2) || null,
      payments: loan.payments.map(payment => ({
        id: payment.id,
        receiptNo: payment.receiptNo,
        amount: payment.amount.toFixed(2),
        method: payment.method,
        transactionReference: payment.transactionReference,
        receiptMimeType: payment.receiptMimeType,
        paidAt: payment.paidAt
      })),
      createdAt: loan.createdAt
    };
  });
  res.json({
    customer: {
      fullName: customer.fullNameEn,
      fullNameEn: customer.fullNameEn,
      fullNameKm: customer.fullNameKm,
      profileImage: customer.profileImage && customer.profileImageMimeType
        ? `data:${customer.profileImageMimeType};base64,${Buffer.from(customer.profileImage).toString('base64')}`
        : null,
      code: customer.code,
      email: customer.user?.email || '',
      phone: customer.phone,
      nationalIdLast4: customer.nationalIdLast4,
      district: customer.district,
      province: customer.province,
      businessName: customer.businessName,
      businessType: customer.businessType,
      monthlyIncomeUsd: customer.monthlyIncomeUsd.toFixed(2),
      monthlyExpenseUsd: customer.monthlyExpenseUsd.toFixed(2),
      householdExpenseUsd: customer.householdExpenseUsd.toFixed(2),
      existingDebtPaymentUsd: customer.existingDebtPaymentUsd.toFixed(2)
    },
    loans
  });
}));
app.post('/api/customer/profile', auth('CUSTOMER'), wrap(async (req, res) => {
  const profile = custSchema.parse(req.body);
  if (await db.customer.findUnique({ where: { userId: req.user.id }, select: { id: true } })) throw fail(409, 'Customer profile already exists.');
  const customerCount = await db.customer.count();
  const customer = await db.customer.create({ data: {
    ...profile,
    userId: req.user.id,
    code: `CUS-${String(customerCount + 1).padStart(6, '0')}`,
    consentDate: new Date()
  } });
  await audit(req.user.id, 'COMPLETE_CUSTOMER_PROFILE', 'Customer', customer.id);
  res.status(201).json({ id: customer.id, code: customer.code });
}));
app.put('/api/customer/profile/photo', auth('CUSTOMER'), parseImageUpload('photo'), wrap(async (req, res) => {
  if (!req.file) throw fail(400, 'Select a profile photo to upload.');
  const mimeType = imageMimeType(req.file.buffer);
  if (!mimeType) throw fail(400, 'Profile photo must be a PNG, JPEG, or WebP image.');
  const customer = await db.customer.findUnique({ where: { userId: req.user.id }, select: { id: true } });
  if (!customer) throw fail(404, 'Customer profile not found.');
  const updated = await db.customer.update({
    where: { id: customer.id },
    data: { profileImage: req.file.buffer, profileImageMimeType: mimeType },
    select: { id: true, profileImage: true, profileImageMimeType: true }
  });
  await audit(req.user.id, 'UPDATE_CUSTOMER_PROFILE_IMAGE', 'Customer', updated.id);
  res.json({
    profileImage: `data:${updated.profileImageMimeType};base64,${Buffer.from(updated.profileImage).toString('base64')}`
  });
}));
app.patch('/api/customer/profile', auth('CUSTOMER'), wrap(async (req, res) => {
  const profile = customerProfileUpdateSchema.parse(req.body);
  const updated = await db.$transaction(async tx => {
    const current = await tx.customer.findUnique({ where: { userId: req.user.id }, select: { id: true } });
    if (!current) throw fail(404, 'Customer profile not found.');
    const customer = await tx.customer.update({
      where: { id: current.id },
      data: profile,
      select: {
        id: true,
        code: true,
        fullNameEn: true,
        fullNameKm: true,
        phone: true,
        nationalIdLast4: true,
        district: true,
        province: true,
        businessName: true,
        businessType: true,
        monthlyIncomeUsd: true,
        monthlyExpenseUsd: true,
        householdExpenseUsd: true,
        existingDebtPaymentUsd: true
      }
    });
    const user = await tx.user.update({ where: { id: req.user.id }, data: { fullName: profile.fullNameEn }, select: { email: true } });
    return { ...customer, email: user.email };
  });
  await audit(req.user.id, 'UPDATE_OWN_CUSTOMER_PROFILE', 'Customer', updated.id, { fields: Object.keys(profile) });
  res.json(updated);
}));
app.post('/api/customer/loans', auth('CUSTOMER'), wrap(async (req, res) => {
  const d = customerLoanSchema.parse(req.body);
  const customer = await db.customer.findUnique({
    where: { userId: req.user.id },
    select: { id: true, consentGiven: true, monthlyIncomeUsd: true, monthlyExpenseUsd: true, householdExpenseUsd: true, existingDebtPaymentUsd: true }
  });
  if (!customer?.consentGiven) throw fail(404, 'Customer profile not found.');
  const terms = await getCustomerLoanTerms();
  const annualRate = terms.defaultAnnualRate;
  if (d.amount < terms.minAmount || d.amount > terms.maxAmount) {
    throw fail(400, `Amount must be between $${terms.minAmount} and $${terms.maxAmount}`);
  }
  if (annualRate > terms.maxAnnualRate) {
    throw fail(400, `Rate exceeds configured cap of ${terms.maxAnnualRate}%`);
  }
  const quote = customerLoanQuote({ customer, ...d, annualRate, maxInstallmentShare: terms.maxInstallmentShare });
  if (!quote.affordabilityPass) {
    throw fail(422, `Affordability check failed: estimated monthly repayment $${quote.monthlyRepayment.toFixed(2)} exceeds the allowed amount.`);
  }
  const count = await db.loan.count();
  const loan = await db.loan.create({ data: {
    loanNumber: `LN-${String(count + 1).padStart(6, '0')}`,
    customerId: customer.id,
    makerId: req.user.id,
    purpose: d.purpose,
    amount: d.amount,
    termMonths: d.termMonths,
    annualRate,
    frequency: d.frequency,
    installmentEstimate: quote.installment.toFixed(2),
    disposableIncome: quote.disposable.toFixed(2),
    affordabilityPass: true
  } });
  await audit(req.user.id, 'SUBMIT_CUSTOMER_LOAN', 'Loan', loan.id, { amount: d.amount, annualRate });
  res.status(201).json(loan);
}));
app.get('/api/customer/loan-terms', auth('CUSTOMER'), wrap(async (_req, res) => {
  const terms = await getCustomerLoanTerms();
  res.json({
    minimumAmount: terms.minAmount,
    maximumAmount: terms.maxAmount,
    defaultAnnualRate: terms.defaultAnnualRate,
    maximumAnnualRate: terms.maxAnnualRate
  });
}));
app.post('/api/customer/loans/preview', auth('CUSTOMER'), wrap(async (req, res) => {
  const d = customerLoanQuoteSchema.parse(req.body);
  const customer = await db.customer.findUnique({
    where: { userId: req.user.id },
    select: { consentGiven: true, monthlyIncomeUsd: true, monthlyExpenseUsd: true, householdExpenseUsd: true, existingDebtPaymentUsd: true }
  });
  if (!customer?.consentGiven) throw fail(404, 'Customer profile not found.');
  const terms = await getCustomerLoanTerms();
  const annualRate = terms.defaultAnnualRate;
  if (d.amount < terms.minAmount || d.amount > terms.maxAmount) {
    throw fail(400, `Amount must be between $${terms.minAmount} and $${terms.maxAmount}`);
  }
  if (annualRate > terms.maxAnnualRate) {
    throw fail(400, `Rate exceeds configured cap of ${terms.maxAnnualRate}%`);
  }
  const quote = customerLoanQuote({ customer, ...d, annualRate, maxInstallmentShare: terms.maxInstallmentShare });
  res.json({
    annualRate: annualRate.toFixed(2),
    installmentAmount: quote.installment.toFixed(2),
    monthlyRepayment: quote.monthlyRepayment.toFixed(2),
    totalRepayment: quote.totalRepayment.toFixed(2),
    totalInterest: quote.totalInterest.toFixed(2),
    disposableIncome: quote.disposable.toFixed(2),
    affordabilityPass: quote.affordabilityPass
  });
}));
app.get('/api/customer/payment-settings', auth('CUSTOMER'), wrap(async (_req, res) => {
  res.json(paymentSettingsDto(await db.paymentSettings.findUnique({ where: { id: 1 } })));
}));
app.post('/api/customer/loans/:id/payments', auth('CUSTOMER'), parseReceiptUpload('receipt'), wrap(async (req, res) => {
  const { amount } = z.object({ amount: z.coerce.number().positive().max(1000000) }).parse(req.body);
  if (!req.file) throw fail(400, 'Upload a payment receipt to continue.');
  const receiptMimeType = paymentReceiptMimeType(req.file.buffer);
  if (!receiptMimeType) throw fail(400, 'Receipt must be a PNG, JPEG, WebP image, or PDF.');
  const customer = await db.customer.findUnique({ where: { userId: req.user.id }, select: { id: true } });
  if (!customer) throw fail(404, 'Customer profile not found.');
  const loan = await db.loan.findUnique({ where: { id: req.params.id }, select: { customerId: true } });
  if (!loan || loan.customerId !== customer.id) throw fail(404, 'Loan not found.');
  const paymentSettings = await db.paymentSettings.findUnique({ where: { id: 1 }, select: { qrImage: true } });
  if (!paymentSettings?.qrImage) throw fail(409, 'The manager has not configured a payment QR code yet.');
  const payment = await db.$transaction(tx => recordPayment(tx, {
    loanId: req.params.id,
    amount,
    method: 'DEMO',
    userId: req.user.id,
    receiptFile: req.file.buffer,
    receiptMimeType
  }));
  await audit(req.user.id, 'CUSTOMER_DEMO_PAYMENT', 'Loan', req.params.id, { amount, paymentId: payment.id });
  res.status(201).json(payment);
}));
app.get('/api/customer/payments/:id/receipt', auth('CUSTOMER'), wrap(async (req, res) => {
  const customer = await db.customer.findUnique({ where: { userId: req.user.id }, select: { id: true } });
  if (!customer) throw fail(404, 'Customer profile not found.');
  const payment = await db.payment.findUnique({
    where: { id: req.params.id },
    select: { id: true, receiptNo: true, receiptFile: true, receiptMimeType: true, loan: { select: { customerId: true } } }
  });
  if (!payment || payment.loan.customerId !== customer.id) throw fail(404, 'Receipt not found.');
  if (!payment.receiptFile || !payment.receiptMimeType) throw fail(404, 'Uploaded receipt not found.');
  res.json({
    receiptNo: payment.receiptNo,
    mimeType: payment.receiptMimeType,
    content: Buffer.from(payment.receiptFile).toString('base64')
  });
}));
app.get('/api/payments/:id/receipt', authStaff(), wrap(async (req, res) => {
  const payment = await db.payment.findUnique({
    where: { id: req.params.id },
    select: { receiptNo: true, receiptFile: true, receiptMimeType: true }
  });
  if (!payment?.receiptFile || !payment.receiptMimeType) throw fail(404, 'Uploaded receipt not found.');
  res.json({
    receiptNo: payment.receiptNo,
    mimeType: payment.receiptMimeType,
    content: Buffer.from(payment.receiptFile).toString('base64')
  });
}));
app.get('/api/customer/messages', auth('CUSTOMER'), wrap(async (req, res) => {
  const customer = await db.customer.findUnique({ where: { userId: req.user.id }, select: { id: true } });
  if (!customer) throw fail(404, 'Customer profile not found.');
  res.json(await db.customerMessage.findMany({ where: { customerId: customer.id }, orderBy: { createdAt: 'desc' } }));
}));
app.post('/api/customer/messages', auth('CUSTOMER'), wrap(async (req, res) => {
  const d = z.object({
    type: z.enum(['CONTACT', 'FEEDBACK']),
    subject: z.string().trim().min(3).max(150),
    body: z.string().trim().min(10).max(5000)
  }).parse(req.body);
  const customer = await db.customer.findUnique({ where: { userId: req.user.id }, select: { id: true } });
  if (!customer) throw fail(404, 'Customer profile not found.');
  const message = await db.customerMessage.create({ data: { ...d, customerId: customer.id } });
  await audit(req.user.id, 'CUSTOMER_MESSAGE', 'CustomerMessage', message.id, { type: message.type });
  res.status(201).json(message);
}));
app.get('/api/manager/messages', auth('MANAGER'), wrap(async (_req, res) => {
  res.json(await db.customerMessage.findMany({
    include: { customer: { select: { code: true, fullNameEn: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100
  }));
}));
app.post('/api/manager/messages/:id/reply', auth('MANAGER'), wrap(async (req, res) => {
  const { reply } = z.object({ reply: z.string().trim().min(2).max(5000) }).parse(req.body);
  const existing = await db.customerMessage.findUnique({ where: { id: req.params.id }, select: { id: true } });
  if (!existing) throw fail(404, 'Message not found.');
  const message = await db.customerMessage.update({
    where: { id: existing.id },
    data: { managerReply: reply, repliedById: req.user.id, repliedAt: new Date(), status: 'RESPONDED' }
  });
  await audit(req.user.id, 'REPLY_CUSTOMER_MESSAGE', 'CustomerMessage', message.id);
  res.json(message);
}));
app.get('/api/manager/payment-settings', auth('MANAGER'), wrap(async (_req, res) => {
  res.json(paymentSettingsDto(await db.paymentSettings.findUnique({ where: { id: 1 } })));
}));
app.put('/api/manager/payment-settings', auth('MANAGER'), parseImageUpload('qr'), wrap(async (req, res) => {
  const d = z.object({
    provider: z.string().trim().min(2).max(80),
    accountName: z.string().trim().min(2).max(100),
    accountNumber: z.string().trim().min(3).max(100),
    instructions: z.string().trim().max(1000),
    clearQr: z.enum(['true', 'false']).default('false')
  }).parse(req.body);
  if (req.file && d.clearQr === 'true') throw fail(400, 'Choose a new QR image or remove the current one, not both.');
  const qrMimeType = req.file ? imageMimeType(req.file.buffer) : null;
  if (req.file && !qrMimeType) throw fail(400, 'QR image must be a PNG, JPEG, or WebP image.');
  const { clearQr, ...fields } = d;
  const imageFields = req.file
    ? { qrImage: req.file.buffer, qrMimeType }
    : clearQr === 'true' ? { qrImage: null, qrMimeType: null } : {};
  const settings = await db.paymentSettings.upsert({
    where: { id: 1 },
    create: { id: 1, ...fields, ...imageFields, updatedById: req.user.id },
    update: { ...fields, ...imageFields, updatedById: req.user.id }
  });
  await audit(req.user.id, 'UPDATE_PAYMENT_SETTINGS', 'PaymentSettings', '1');
  res.json(paymentSettingsDto(settings));
}));
app.get('/api/customers', authStaff(), wrap(async (req, res) => {
  const q = String(req.query.q || '');
  res.json(await db.customer.findMany({
    where: q ? { OR: [{ fullNameEn: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }, { code: { contains: q } }] } : {},
    select: {
      id: true,
      code: true,
      userId: true,
      fullNameEn: true,
      fullNameKm: true,
      phone: true,
      nationalIdLast4: true,
      businessName: true,
      district: true,
      province: true,
      businessType: true,
      monthlyIncomeUsd: true,
      monthlyExpenseUsd: true,
      householdExpenseUsd: true,
      existingDebtPaymentUsd: true,
      consentGiven: true,
      consentDate: true,
      cbcStatus: true,
      isSample: true,
      createdAt: true,
      user: { select: { email: true, createdAt: true } }
    },
    orderBy: { createdAt: 'desc' },
    take: 100
  }));
}));
app.post('/api/customers', auth('LOAN_OFFICER', 'MANAGER'), wrap(async (req, res) => {
  const d = custSchema.parse(req.body), n = await db.customer.count();
  const c = await db.customer.create({ data: { ...d, code: `CUS-${String(n + 1).padStart(6, '0')}`, consentDate: new Date() } });
  await audit(req.user.id, 'CREATE', 'Customer', c.id); res.status(201).json(c);
}));
app.get('/api/loans', authStaff(), wrap(async (_q, res) => {
  const loans = await db.loan.findMany({
  include: {
    customer: { select: { fullNameEn: true, code: true, userId: true } },
    installments: { orderBy: { number: 'asc' }, select: { number: true, dueDate: true, principalDue: true, principalPaid: true, interestDue: true, interestPaid: true, status: true } },
    payments: { orderBy: { paidAt: 'desc' }, select: { id: true, paidAt: true, amount: true, principalPart: true, interestPart: true, receiptNo: true, method: true, transactionReference: true, receiptMimeType: true } }
  },
  orderBy: { createdAt: 'desc' },
  take: 100
  });
  res.json(loans.map(loan => ({
    ...loan,
    customer: { fullNameEn: loan.customer.fullNameEn, code: loan.customer.code }
  })));
}));
app.post('/api/loans', auth('LOAN_OFFICER', 'MANAGER'), wrap(async (req, res) => {
  const d = z.object({ customerId: z.string().uuid(), purpose: z.string().min(3), amount: z.coerce.number(), termMonths: z.coerce.number().int().min(3).max(36),
    annualRate: z.coerce.number().optional(), frequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY']).default('MONTHLY'), overrideReason: z.string().optional() }).parse(req.body);
  const [min, max, cap, defRate, dsr] = await Promise.all([setting('loan.minUsd', 500), setting('loan.maxUsd', 5000), setting('interest.maxAnnualRate', 18), setting('interest.defaultAnnualRate', 15), setting('affordability.maxInstallmentShare', 0.5)]);
  const rate = d.annualRate ?? defRate;
  if (d.amount < min || d.amount > max) throw fail(400, `Amount must be between $${min} and $${max}`);
  if (rate > cap) throw fail(400, `Rate exceeds configured cap of ${cap}% (verify current NBC limit)`);
  const c = await db.customer.findUnique({
    where: { id: d.customerId },
    select: { id: true, consentGiven: true, monthlyIncomeUsd: true, monthlyExpenseUsd: true, householdExpenseUsd: true, existingDebtPaymentUsd: true }
  });
  if (!c?.consentGiven) throw fail(400, 'Customer consent missing');
  const s = schedule({ principal: d.amount, annualRate: rate, termMonths: d.termMonths, frequency: d.frequency });
  const inst = new Decimal(s[0].principalDue).plus(s[0].interestDue);
  const perMonth = { MONTHLY: 1, BIWEEKLY: 26 / 12, WEEKLY: 52 / 12 }[d.frequency];
  const disposable = new Decimal(c.monthlyIncomeUsd).minus(c.monthlyExpenseUsd).minus(c.householdExpenseUsd).minus(c.existingDebtPaymentUsd);
  const pass = inst.mul(perMonth).lte(disposable.mul(dsr));
  if (!pass && !d.overrideReason) throw fail(422, `Affordability failed: monthly repayment ${inst.mul(perMonth).toFixed(2)} exceeds ${dsr * 100}% of disposable income ${disposable.toFixed(2)}. Provide an override reason for reviewer attention.`);
  const n = await db.loan.count();
  const loan = await db.loan.create({ data: { loanNumber: `LN-${String(n + 1).padStart(6, '0')}`, customerId: c.id, makerId: req.user.id, purpose: d.purpose, amount: d.amount, termMonths: d.termMonths,
    annualRate: rate, frequency: d.frequency, installmentEstimate: inst.toFixed(2), disposableIncome: disposable.toFixed(2), affordabilityPass: pass, overrideReason: d.overrideReason } });
  await audit(req.user.id, 'CREATE', 'Loan', loan.id, { amount: d.amount, pass }); res.status(201).json(loan);
}));
app.post('/api/loans/preview', auth('LOAN_OFFICER', 'MANAGER'), wrap(async (req, res) => {
  const d = z.object({
    customerId: z.string().uuid(),
    amount: z.coerce.number().positive(),
    termMonths: z.coerce.number().int().min(3).max(36),
    annualRate: z.coerce.number().min(0).optional(),
    frequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY']).default('MONTHLY')
  }).parse(req.body);
  const [defRate, dsr] = await Promise.all([setting('interest.defaultAnnualRate', 15), setting('affordability.maxInstallmentShare', 0.5)]);
  const rate = d.annualRate ?? defRate;
  const customer = await db.customer.findUnique({
    where: { id: d.customerId },
    select: { monthlyIncomeUsd: true, monthlyExpenseUsd: true, householdExpenseUsd: true, existingDebtPaymentUsd: true }
  });
  if (!customer) throw fail(404, 'Customer not found');
  const rows = schedule({ principal: d.amount, annualRate: rate, termMonths: d.termMonths, frequency: d.frequency });
  const firstInstallment = new Decimal(rows[0].principalDue).plus(rows[0].interestDue);
  const perMonth = { MONTHLY: 1, BIWEEKLY: 26 / 12, WEEKLY: 52 / 12 }[d.frequency];
  const disposable = new Decimal(customer.monthlyIncomeUsd)
    .minus(customer.monthlyExpenseUsd)
    .minus(customer.householdExpenseUsd)
    .minus(customer.existingDebtPaymentUsd);
  const monthlyRepayment = firstInstallment.mul(perMonth);
  res.json({
    firstInstallment: firstInstallment.toFixed(2),
    monthlyRepayment: monthlyRepayment.toFixed(2),
    disposableIncome: disposable.toFixed(2),
    affordabilityPass: monthlyRepayment.lte(disposable.mul(dsr)),
    installmentCount: rows.length,
    schedule: rows
  });
}));
app.get('/api/loans/:id', authStaff(), wrap(async (req, res) => res.json(await db.loan.findUnique({
  where: { id: req.params.id },
  include: {
    customer: {
      select: {
        id: true,
        code: true,
        userId: true,
        fullNameEn: true,
        fullNameKm: true,
        phone: true,
        nationalIdLast4: true,
        district: true,
        province: true,
        businessName: true,
        businessType: true,
        monthlyIncomeUsd: true,
        monthlyExpenseUsd: true,
        householdExpenseUsd: true,
        existingDebtPaymentUsd: true,
        consentGiven: true,
        consentDate: true,
        cbcStatus: true,
        isSample: true,
        createdAt: true
      }
    },
    installments: { orderBy: { number: 'asc' } },
    payments: { select: { id: true, receiptNo: true, amount: true, principalPart: true, interestPart: true, method: true, transactionReference: true, receiptMimeType: true, paidAt: true } }
  }
}))));
app.post('/api/loans/:id/decision', auth('MANAGER'), wrap(async (req, res) => {
  const { approve } = z.object({ approve: z.boolean() }).parse(req.body);
  const loan = await db.loan.findUnique({ where: { id: req.params.id } });
  if (loan.status !== 'SUBMITTED') throw fail(409, 'Loan is not awaiting review');
  if (loan.makerId === req.user.id) throw fail(403, 'Maker-checker: you cannot approve your own application');
  const me = await db.user.findUnique({ where: { id: req.user.id } });
  if (approve && new Decimal(loan.amount).gt(me.approvalLimitUsd)) throw fail(403, `Amount exceeds your approval limit ($${me.approvalLimitUsd})`);
  const u = await db.loan.update({ where: { id: loan.id }, data: { status: approve ? 'APPROVED' : 'REJECTED', checkerId: req.user.id } });
  await audit(req.user.id, approve ? 'APPROVE' : 'REJECT', 'Loan', loan.id); res.json(u);
}));
app.post('/api/loans/:id/disburse', auth('CASHIER', 'MANAGER'), wrap(async (req, res) => {
  const loan = await db.loan.findUnique({ where: { id: req.params.id } });
  if (loan.status !== 'APPROVED' || !loan.checkerId) throw fail(409, 'Only reviewer-approved loans can be disbursed');
  const rows = schedule({ principal: loan.amount, annualRate: loan.annualRate, termMonths: loan.termMonths, frequency: loan.frequency });
  await db.$transaction([db.installment.createMany({ data: rows.map(r => ({ ...r, loanId: loan.id })) }), db.loan.update({ where: { id: loan.id }, data: { status: 'ACTIVE', disbursedAt: new Date() } })]);
  await audit(req.user.id, 'DISBURSE', 'Loan', loan.id); res.json({ ok: true, installments: rows.length });
}));
app.post('/api/loans/:id/payments', auth('CASHIER', 'LOAN_OFFICER', 'MANAGER'), wrap(async (req, res) => {
  const d = z.object({
    amount: z.coerce.number().positive(),
    method: z.enum(['CASH', 'BANK_TRANSFER', 'MOBILE_WALLET']).default('CASH'),
    transactionReference: z.string().trim().max(120).optional().transform(value => value || null),
    paidAt: z.coerce.date().optional()
  }).superRefine((value, context) => {
    if (value.method !== 'CASH' && !value.transactionReference) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['transactionReference'], message: 'A transaction reference is required for bank or wallet payments.' });
    }
  }).parse(req.body);
  let payment;
  try {
    payment = await db.$transaction(tx => recordPayment(tx, {
      loanId: req.params.id,
      ...d,
      userId: req.user.id
    }));
  } catch (error) {
    if (error.code === 'P2002' && String(error.meta?.target).includes('transactionReference')) {
      throw fail(409, 'This transaction reference is already recorded.');
    }
    throw error;
  }
  await audit(req.user.id, 'PAYMENT', 'Loan', req.params.id, { amount: d.amount, method: d.method, transactionReference: d.transactionReference });
  res.status(201).json(payment);
}));
app.get('/api/dashboard', authStaff(), wrap(async (_q, res) => {
  const now = new Date(), act = ['ACTIVE', 'OVERDUE', 'NON_PERFORMING'];
  const [customers, loans, pays] = await Promise.all([
    db.customer.count(),
    db.loan.findMany({
      where: { status: { in: act } },
      select: {
        installments: {
          select: { dueDate: true, status: true, principalDue: true, principalPaid: true }
        }
      }
    }),
    db.payment.aggregate({ _sum: { amount: true, interestPart: true } })
  ]);
  const insts = loans.flatMap(loan => loan.installments);
  const outstanding = insts.reduce((a, i) => a.plus(i.principalDue).minus(i.principalPaid), new Decimal(0));
  const dpd = l => { const o = l.installments.filter(i => i.status !== 'PAID' && i.dueDate < now).sort((a, b) => a.dueDate - b.dueDate)[0]; return o ? Math.floor((now - o.dueDate) / 864e5) : 0; };
  const d = loans.map(dpd);
  res.json({ customers, activeLoans: loans.length, outstandingPrincipal: outstanding.toFixed(2), repaymentsReceived: new Decimal(pays._sum.amount || 0).toFixed(2), interestIncome: new Decimal(pays._sum.interestPart || 0).toFixed(2),
    overdueLoans: d.filter(x => x > 0).length, nonPerforming: d.filter(x => x > 90).length, par30: d.filter(x => x > 30).length });
}));
app.get('/api/company-expenses', authStaff(), wrap(async (req, res) => {
  const { month } = z.object({ month: monthSchema }).parse(req.query);
  const expenses = await db.companyExpense.findMany({
    where: { month },
    select: { category: true, amount: true },
    orderBy: { category: 'asc' }
  });
  res.json(expenses.map(expense => ({ category: expense.category, amount: expense.amount.toFixed(2) })));
}));
app.get('/api/company-expenses/requests', auth('MANAGER', 'ACCOUNTANT'), wrap(async (req, res) => {
  const { month } = z.object({ month: monthSchema.optional() }).parse(req.query);
  const managerView = ['MANAGER', 'SUPER_ADMIN'].includes(req.user.role);
  const requests = await db.companyExpenseRequest.findMany({
    where: managerView
      ? { status: 'PENDING', ...(month ? { month } : {}) }
      : { OR: [{ submittedById: req.user.id }, { status: 'PENDING' }], ...(month ? { month } : {}) },
    include: {
      submittedBy: { select: { fullName: true, email: true } },
      items: { orderBy: { category: 'asc' }, select: { category: true, amount: true } }
    },
    orderBy: { createdAt: 'desc' },
    take: 100
  });
  res.json(requests.map(request => ({
    id: request.id,
    month: request.month,
    status: request.status,
    createdAt: request.createdAt,
    submittedBy: request.submittedBy,
    items: request.items.map(item => ({ category: item.category, amount: item.amount.toFixed(2) }))
  })));
}));
app.post('/api/company-expenses/requests', auth('ACCOUNTANT'), wrap(async (req, res) => {
  const data = companyExpenseSubmissionSchema.parse(req.body);
  let request;
  try {
    request = await db.$transaction(async tx => {
      const created = await tx.companyExpenseRequest.create({
        data: {
          month: data.month,
          pendingMonth: data.month,
          submittedById: req.user.id,
          items: { create: data.expenses.map(expense => ({ category: expense.category, amount: expense.amount.toFixed(2) })) }
        },
        include: {
          submittedBy: { select: { fullName: true, email: true } },
          items: { orderBy: { category: 'asc' }, select: { category: true, amount: true } }
        }
      });
      await tx.auditLog.create({
        data: { userId: req.user.id, action: 'SUBMIT_COMPANY_EXPENSES', entity: 'CompanyExpenseRequest', entityId: created.id, detail: { month: data.month } }
      });
      return created;
    });
  } catch (error) {
    if (error.code === 'P2002') throw fail(409, 'An expense update for this month is already awaiting manager review.');
    throw error;
  }
  res.status(201).json({
    id: request.id,
    month: request.month,
    status: request.status,
    createdAt: request.createdAt,
    submittedBy: request.submittedBy,
    items: request.items.map(item => ({ category: item.category, amount: item.amount.toFixed(2) }))
  });
}));
app.post('/api/company-expenses/requests/:id/review', auth('MANAGER'), wrap(async (req, res) => {
  const { decision } = z.object({ decision: z.enum(['APPROVED', 'REJECTED']) }).parse(req.body);
  const request = await db.$transaction(async tx => {
    const updated = await tx.companyExpenseRequest.updateMany({
      where: { id: req.params.id, status: 'PENDING' },
      data: { status: decision, pendingMonth: null, reviewedById: req.user.id, reviewedAt: new Date() }
    });
    if (!updated.count) throw fail(404, 'Expense request not found or already reviewed.');
    const reviewedRequest = await tx.companyExpenseRequest.findUnique({
      where: { id: req.params.id },
      include: { items: true }
    });
    if (decision === 'APPROVED') {
      for (const item of reviewedRequest.items) {
        await tx.companyExpense.upsert({
          where: { month_category: { month: reviewedRequest.month, category: item.category } },
          create: { month: reviewedRequest.month, category: item.category, amount: item.amount, updatedById: req.user.id },
          update: { amount: item.amount, updatedById: req.user.id }
        });
      }
    }
    await tx.auditLog.create({
      data: { userId: req.user.id, action: `REVIEW_COMPANY_EXPENSES_${decision}`, entity: 'CompanyExpenseRequest', entityId: req.params.id, detail: { month: reviewedRequest.month, submittedById: reviewedRequest.submittedById } }
    });
    return reviewedRequest;
  });
  res.json({ id: request.id, month: request.month, status: request.status });
}));
app.get('/api/risk-dashboard', auth('ACCOUNTANT'), wrap(async (_req, res) => {
  const now = new Date();
  const activeStatuses = ['ACTIVE', 'OVERDUE', 'NON_PERFORMING'];
  const loans = await db.loan.findMany({
    where: { status: { in: activeStatuses } },
    select: {
      id: true,
      loanNumber: true,
      status: true,
      customer: { select: { fullNameEn: true, code: true } },
      installments: { select: { dueDate: true, principalDue: true, principalPaid: true, status: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
  const portfolio = loans.map(loan => {
    const outstandingPrincipal = loan.installments.reduce(
      (total, installment) => total.plus(installment.principalDue).minus(installment.principalPaid),
      new Decimal(0)
    );
    const pastDueDays = loan.installments
      .filter(installment => installment.status !== 'PAID' && installment.dueDate < now)
      .map(installment => Math.floor((now - installment.dueDate) / 864e5));
    const daysPastDue = pastDueDays.length ? Math.max(...pastDueDays) : 0;
    const riskBand = daysPastDue > 90 || loan.status === 'NON_PERFORMING'
      ? 'CRITICAL'
      : daysPastDue > 30 ? 'HIGH' : daysPastDue > 0 ? 'WATCH' : 'CURRENT';
    return {
      loanNumber: loan.loanNumber,
      customerName: loan.customer.fullNameEn,
      customerCode: loan.customer.code,
      status: loan.status,
      outstandingPrincipal: outstandingPrincipal.toFixed(2),
      daysPastDue,
      riskBand
    };
  });
  const totalOutstanding = portfolio.reduce((total, loan) => total.plus(loan.outstandingPrincipal), new Decimal(0));
  const par30Portfolio = portfolio.filter(loan => loan.daysPastDue > 30);
  const par30Amount = par30Portfolio.reduce((total, loan) => total.plus(loan.outstandingPrincipal), new Decimal(0));
  const nonPerforming = portfolio.filter(loan => loan.daysPastDue > 90 || loan.status === 'NON_PERFORMING').length;
  portfolio.sort((a, b) => b.daysPastDue - a.daysPastDue || Number(b.outstandingPrincipal) - Number(a.outstandingPrincipal));
  res.json({
    summary: {
      activeLoans: portfolio.length,
      overdueLoans: portfolio.filter(loan => loan.daysPastDue > 0).length,
      par30Amount: par30Amount.toFixed(2),
      par30Ratio: totalOutstanding.gt(0) ? par30Amount.div(totalOutstanding).mul(100).toFixed(2) : '0.00',
      nonPerforming
    },
    loans: portfolio
  });
}));
app.listen(process.env.PORT || 4000, () => console.log('MMS API on :' + (process.env.PORT || 4000)));
