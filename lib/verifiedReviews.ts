export const REVIEWABLE_ORDER_STATUSES = ['Delivered', 'Completed'] as const;

export function isReviewableOrderStatus(status: unknown): status is typeof REVIEWABLE_ORDER_STATUSES[number] {
  return typeof status === 'string'
    && REVIEWABLE_ORDER_STATUSES.some(reviewableStatus => reviewableStatus === status);
}

export function isVerifiedProductReview(review: { is_verified_owner?: unknown }): boolean {
  return review.is_verified_owner === true;
}
