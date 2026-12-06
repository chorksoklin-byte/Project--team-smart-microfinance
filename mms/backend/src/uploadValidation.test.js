import test from 'node:test';
import assert from 'node:assert/strict';
import { imageMimeType, paymentReceiptMimeType } from './uploadValidation.js';

test('accepts supported receipt file signatures', () => {
  assert.equal(paymentReceiptMimeType(Buffer.from('%PDF-1.7')), 'application/pdf');
  assert.equal(paymentReceiptMimeType(Buffer.from('89504e470d0a1a0a', 'hex')), 'image/png');
  assert.equal(paymentReceiptMimeType(Buffer.from('ffd8ff', 'hex')), 'image/jpeg');
  assert.equal(paymentReceiptMimeType(Buffer.from('RIFF0000WEBP', 'ascii')), 'image/webp');
});

test('rejects unsupported or misleading receipt file contents', () => {
  assert.equal(paymentReceiptMimeType(Buffer.from('not a receipt')), null);
  assert.equal(imageMimeType(Buffer.from('%PDF-1.7')), null);
});
