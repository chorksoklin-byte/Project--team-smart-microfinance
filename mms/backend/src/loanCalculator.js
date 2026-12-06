import Decimal from 'decimal.js';
const PER = { WEEKLY: 52, BIWEEKLY: 26, MONTHLY: 12 };
export function monthlyEquivalent(installment, frequency) {
  const periodsPerYear = PER[frequency];
  if (!periodsPerYear) throw new RangeError(`Unsupported repayment frequency: ${frequency}`);
  return new Decimal(installment).mul(periodsPerYear).div(12).toDecimalPlaces(2);
}
export function schedule({ principal, annualRate, termMonths, frequency = 'MONTHLY', method = 'DECLINING_BALANCE', start = new Date() }) {
  const ppy = PER[frequency], n = Math.round((termMonths * ppy) / 12);
  const P = new Decimal(principal), r = new Decimal(annualRate).div(100).div(ppy);
  const pmt = r.isZero() ? P.div(n) : P.mul(r).div(new Decimal(1).minus(new Decimal(1).plus(r).pow(-n)));
  let bal = P; const rows = [];
  for (let i = 1; i <= n; i++) {
    let interest = method === 'FLAT' ? P.mul(annualRate).div(100).mul(termMonths).div(12).div(n) : bal.mul(r);
    let prin = method === 'FLAT' ? P.div(n) : pmt.minus(interest);
    interest = interest.toDecimalPlaces(2); prin = prin.toDecimalPlaces(2);
    if (i === n) prin = bal;
    bal = bal.minus(prin);
    const d = new Date(start);
    if (frequency === 'MONTHLY') d.setMonth(d.getMonth() + i); else d.setDate(d.getDate() + i * (frequency === 'WEEKLY' ? 7 : 14));
    rows.push({ number: i, dueDate: d, principalDue: prin.toFixed(2), interestDue: interest.toFixed(2) });
  }
  return rows;
}
