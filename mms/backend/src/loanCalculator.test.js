import test from 'node:test'; import assert from 'node:assert'; import Decimal from 'decimal.js';
import { monthlyEquivalent, schedule } from './loanCalculator.js';
test('principal sums to loan amount', () => {
  const s = schedule({ principal: 1000, annualRate: 15, termMonths: 12 });
  assert.equal(s.length, 12);
  assert.equal(s.reduce((a, x) => a.plus(x.principalDue), new Decimal(0)).toFixed(2), '1000.00');
  assert.equal(s[0].interestDue, '12.50');
});
test('flat method interest is constant', () => {
  const s = schedule({ principal: 1200, annualRate: 12, termMonths: 12, method: 'FLAT' });
  assert.ok(s.every(x => x.interestDue === '12.00'));
});
test('monthly repayment equivalent accounts for repayment frequency', () => {
  assert.equal(monthlyEquivalent('100.00', 'MONTHLY').toFixed(2), '100.00');
  assert.equal(monthlyEquivalent('50.00', 'BIWEEKLY').toFixed(2), '108.33');
  assert.equal(monthlyEquivalent('25.00', 'WEEKLY').toFixed(2), '108.33');
});
