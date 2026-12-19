import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDeliveryWindow } from '../lib/deliveryEta.ts';

test('normalizes optional delivery windows without inventing a default', () => {
  assert.equal(normalizeDeliveryWindow(' 1-2 business days '), '1-2 business days');
  assert.equal(normalizeDeliveryWindow('  '), undefined);
  assert.equal(normalizeDeliveryWindow(undefined), undefined);
});

test('rejects malformed or oversized delivery windows', () => {
  assert.throws(() => normalizeDeliveryWindow(123), /must be text/);
  assert.throws(() => normalizeDeliveryWindow(`x${'a'.repeat(80)}`), /80 characters/);
  assert.throws(() => normalizeDeliveryWindow('same day\nmaybe'), /one line/);
});
