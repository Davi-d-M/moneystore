import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseStorefrontEngagement,
  unavailableStorefrontEngagement
} from '../lib/storefrontEngagement.ts';

test('parses consented click and repeat-visit metrics from the analytics report', () => {
  const report = parseStorefrontEngagement({
    summary: {
      sessions: 100,
      visitors: 80,
      pageViews: 240,
      pageViewSessions: 90,
      interactiveClicks: 150,
      clickEngagedSessions: 45,
      clickRate: 50,
      returningVisitors: 20,
      returningVisitorRate: 25
    },
    funnel: {
      productViewers: 60,
      cartSessions: 25,
      checkoutSessions: 18,
      purchasers: 12
    }
  }, 30);

  assert.equal(report.available, true);
  assert.equal(report.clickRate, 50);
  assert.equal(report.returningVisitorRate, 25);
  assert.equal(report.funnel.purchasers, 12);
});

test('keeps rates unavailable when their denominator is zero', () => {
  const report = parseStorefrontEngagement({
    summary: {
      sessions: 0,
      visitors: 0,
      pageViews: 0,
      pageViewSessions: 0,
      interactiveClicks: 0,
      clickEngagedSessions: 0,
      clickRate: null,
      returningVisitors: 0,
      returningVisitorRate: null
    },
    funnel: {
      productViewers: 0,
      cartSessions: 0,
      checkoutSessions: 0,
      purchasers: 0
    }
  }, 30);

  assert.equal(report.available, true);
  assert.equal(report.clickRate, null);
  assert.equal(report.returningVisitorRate, null);
});

test('reports incomplete metrics instead of substituting zeroes', () => {
  const report = parseStorefrontEngagement({ summary: {}, funnel: {} }, 30);
  assert.equal(report.available, false);
  assert.match(report.reason, /incomplete/i);
  assert.equal(unavailableStorefrontEngagement(30, 'migration missing').reason, 'migration missing');
});
