import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPurchaseIntentInsights,
  scorePurchaseIntent
} from '../lib/purchasePropensity.ts';

const now = new Date('2026-04-20T12:00:00.000Z');

function order(userId, createdAt, overrides = {}) {
  return {
    user_id: userId,
    customer_name: `Buyer ${userId}`,
    customer_phone: '254712345678',
    total_price: 2500,
    status: 'Delivered',
    created_at: createdAt,
    ...overrides
  };
}

test('purchase score uses recency and repeat purchases without claiming a probability', () => {
  const score = scorePurchaseIntent([
    order('user-1', '2026-04-18T12:00:00.000Z'),
    order('user-1', '2026-03-20T12:00:00.000Z')
  ], now);

  assert.deepEqual(
    { score: score.score, band: score.band, historyCoverage: score.historyCoverage },
    { score: 80, band: 'High', historyCoverage: 'Moderate' }
  );
  assert.ok(score.signals.includes('Repeat buyer'));
});

test('purchase scoring ignores non-completed orders and invalid or future dates', () => {
  const score = scorePurchaseIntent([
    order('user-1', '2026-04-18T12:00:00.000Z', { status: 'Cancelled' }),
    order('user-1', '2026-04-21T12:00:00.000Z')
  ], now);
  assert.equal(score, null);
});

test('future-dated orders do not inflate purchase frequency', () => {
  const score = scorePurchaseIntent([
    order('user-1', '2026-04-18T12:00:00.000Z'),
    order('user-1', '2026-04-21T12:00:00.000Z')
  ], now);

  assert.equal(score.score, 45);
});

test('insights exclude customers without personalization consent and separate marketing opt-in', () => {
  const insights = buildPurchaseIntentInsights([
    order('consented', '2026-04-18T12:00:00.000Z'),
    order('not-consented', '2026-04-18T12:00:00.000Z')
  ], [
    { user_id: 'consented', personalization: true, marketing: false },
    { user_id: 'not-consented', personalization: false, marketing: true }
  ], now, true);

  assert.equal(insights.scoredCustomers, 1);
  assert.equal(insights.customers[0].marketingConsented, false);
  assert.equal(insights.customers[0].averageBasket, 2500);
});

test('historical validation only publishes purchase rates after the minimum sample', () => {
  const orders = Array.from({ length: 9 }, (_, index) =>
    order(`buyer-${index}`, '2026-03-18T12:00:00.000Z')
  );
  const consents = orders.map(row => ({
    user_id: row.user_id,
    personalization: true,
    marketing: false
  }));
  const insights = buildPurchaseIntentInsights(orders, consents, now, false);
  const moderate = insights.validation.bands.find(row => row.band === 'Moderate');

  assert.equal(moderate.sampleSize, null);
  assert.equal(moderate.purchaseRate, null);
  assert.equal(insights.customers.length, 0);
});

test('historical validation rate matches purchases in the later holdout window', () => {
  const orders = Array.from({ length: 10 }, (_, index) => [
    order(`buyer-${index}`, '2026-03-18T12:00:00.000Z'),
    ...(index < 4 ? [order(`buyer-${index}`, '2026-04-01T12:00:00.000Z')] : [])
  ]).flat();
  const consents = Array.from({ length: 10 }, (_, index) => ({
    user_id: `buyer-${index}`,
    personalization: true,
    marketing: false
  }));
  const insights = buildPurchaseIntentInsights(orders, consents, now, false);
  const moderate = insights.validation.bands.find(row => row.band === 'Moderate');

  assert.equal(moderate.sampleSize, 10);
  assert.equal(moderate.purchases, 4);
  assert.equal(moderate.purchaseRate, 40);
});
