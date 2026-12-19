import test from 'node:test';
import assert from 'node:assert/strict';
import { getSafeAuthReturnPath } from '../lib/authReturnPath.ts';

test('allows the account page as a safe post-auth destination', () => {
  assert.equal(getSafeAuthReturnPath('/profile'), '/profile');
});

test('preserves the merchant onboarding return path', () => {
  assert.equal(
    getSafeAuthReturnPath('/merchant/onboarding?step=details#form'),
    '/merchant/onboarding?step=details#form'
  );
});

test('rejects external and unapproved post-auth destinations', () => {
  assert.equal(getSafeAuthReturnPath('//example.com'), undefined);
  assert.equal(getSafeAuthReturnPath('https://example.com/profile'), undefined);
  assert.equal(getSafeAuthReturnPath('/admin'), undefined);
});
