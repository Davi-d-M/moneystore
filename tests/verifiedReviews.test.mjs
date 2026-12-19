import test from 'node:test';
import assert from 'node:assert/strict';
import { isReviewableOrderStatus, isVerifiedProductReview } from '../lib/verifiedReviews.ts';

test('review eligibility starts only after delivery or completion', () => {
  assert.equal(isReviewableOrderStatus('Delivered'), true);
  assert.equal(isReviewableOrderStatus('Completed'), true);
  assert.equal(isReviewableOrderStatus('Paid'), false);
  assert.equal(isReviewableOrderStatus('Processing'), false);
  assert.equal(isReviewableOrderStatus(null), false);
});

test('public review displays require a verified completed purchase', () => {
  assert.equal(isVerifiedProductReview({ is_verified_owner: true }), true);
  assert.equal(isVerifiedProductReview({ is_verified_owner: false }), false);
  assert.equal(isVerifiedProductReview({}), false);
});
