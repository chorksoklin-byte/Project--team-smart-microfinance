// ALL DATA BELOW IS SAMPLE / ILLUSTRATIVE. Regulatory values need NBC confirmation.
import { PrismaClient } from '@prisma/client'; import bcrypt from 'bcryptjs';
const db = new PrismaClient(); const hash = await bcrypt.hash('Demo@12345', 12);
const users = [['admin@demo.mms','System Admin','SUPER_ADMIN',100000],['manager@demo.mms','Sokha Chan (Manager)','MANAGER',5000],['officer@demo.mms','Dara Kim (Loan Officer)','LOAN_OFFICER',0],['cashier@demo.mms','Srey Pich (Cashier)','CASHIER',0]];
for (const [email, fullName, role, lim] of users) await db.user.upsert({ where: { email }, update: {}, create: { email, fullName, role, passwordHash: hash, approvalLimitUsd: lim } });
const S = [['loan.minUsd','500'],['loan.maxUsd','5000'],['interest.defaultAnnualRate','15'],['interest.maxAnnualRate','18'],['affordability.maxInstallmentShare','0.5'],['capital.planningTargetUsd','1500000']];
for (const [key, value] of S) await db.systemSetting.upsert({ where: { key }, update: {}, create: { key, value, requiresNbcConfirmation: true, note: 'Illustrative - confirm with current NBC rules' } });
const C = [['Chea Sophea','ចៀ សុភា','Grocery shop','Toul Kork',900,520],['Meas Vannak','មាស វណ្ណៈ','Market vendor','Russey Keo',700,380],['Lim Chantha','លឹម ចាន់ថា','Cafe','Chamkar Mon',1500,900],['Heng Sreyneang','ហេង ស្រីនាង','Clothing shop','Sen Sok',1100,650],['Pov Rithy','ពៅ រិទ្ធី','Restaurant','Daun Penh',2400,1500]];
for (const [i, [fullNameEn, fullNameKm, businessType, district, inc, exp]] of C.entries()) {
  const code = `CUS-${String(i + 1).padStart(6, '0')}`;
  await db.customer.upsert({ where: { code }, update: {}, create: { code, fullNameEn, fullNameKm, phone: `01234567${i}`, nationalIdLast4: `10${i}${i}`, district, businessName: `${fullNameEn.split(' ')[1]} ${businessType}`, businessType, monthlyIncomeUsd: inc, monthlyExpenseUsd: exp, householdExpenseUsd: 150, consentGiven: true, consentDate: new Date(), isSample: true } });
}
console.log('Seeded sample data. Login: manager@demo.mms / Demo@12345'); await db.$disconnect();
