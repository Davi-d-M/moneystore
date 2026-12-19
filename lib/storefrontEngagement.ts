export interface StorefrontEngagement {
  available: boolean;
  reason?: string;
  windowDays: number;
  sessions: number;
  visitors: number;
  pageViews: number;
  pageViewSessions: number;
  interactiveClicks: number;
  clickEngagedSessions: number;
  clickRate: number | null;
  returningVisitors: number;
  returningVisitorRate: number | null;
  funnel: {
    productViewers: number;
    cartSessions: number;
    checkoutSessions: number;
    purchasers: number;
  };
}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function finiteNumber(value: unknown): number | null {
  if ((typeof value !== 'number' && typeof value !== 'string') || (typeof value === 'string' && !value.trim())) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function unavailableStorefrontEngagement(windowDays: number, reason: string): StorefrontEngagement {
  return {
    available: false,
    reason,
    windowDays,
    sessions: 0,
    visitors: 0,
    pageViews: 0,
    pageViewSessions: 0,
    interactiveClicks: 0,
    clickEngagedSessions: 0,
    clickRate: 0,
    returningVisitors: 0,
    returningVisitorRate: 0,
    funnel: {
      productViewers: 0,
      cartSessions: 0,
      checkoutSessions: 0,
      purchasers: 0
    }
  };
}

export function parseStorefrontEngagement(value: unknown, windowDays: number): StorefrontEngagement {
  const root = record(value);
  const summary = record(root?.summary);
  const funnel = record(root?.funnel);
  if (!summary || !funnel) {
    return unavailableStorefrontEngagement(windowDays, 'Storefront engagement data is unavailable or has an unexpected format.');
  }

  const sessions = finiteNumber(summary.sessions);
  const visitors = finiteNumber(summary.visitors);
  const pageViews = finiteNumber(summary.pageViews);
  const pageViewSessions = finiteNumber(summary.pageViewSessions);
  const interactiveClicks = finiteNumber(summary.interactiveClicks);
  const clickEngagedSessions = finiteNumber(summary.clickEngagedSessions);
  const clickRate = summary.clickRate === null && pageViewSessions === 0 ? null : finiteNumber(summary.clickRate);
  const returningVisitors = finiteNumber(summary.returningVisitors);
  const returningVisitorRate = summary.returningVisitorRate === null && visitors === 0
    ? null
    : finiteNumber(summary.returningVisitorRate);
  const productViewers = finiteNumber(funnel.productViewers);
  const cartSessions = finiteNumber(funnel.cartSessions);
  const checkoutSessions = finiteNumber(funnel.checkoutSessions);
  const purchasers = finiteNumber(funnel.purchasers);
  if (
    sessions === null || visitors === null || pageViews === null
    || pageViewSessions === null || interactiveClicks === null
    || clickEngagedSessions === null || (clickRate === null && pageViewSessions > 0)
    || returningVisitors === null || (returningVisitorRate === null && visitors > 0)
    || productViewers === null || cartSessions === null
    || checkoutSessions === null || purchasers === null
  ) {
    return unavailableStorefrontEngagement(windowDays, 'Storefront engagement metrics are incomplete. Apply the latest storefront analytics migration.');
  }

  return {
    available: true,
    windowDays,
    sessions,
    visitors,
    pageViews,
    pageViewSessions,
    interactiveClicks,
    clickEngagedSessions,
    clickRate,
    returningVisitors,
    returningVisitorRate,
    funnel: {
      productViewers,
      cartSessions,
      checkoutSessions,
      purchasers
    }
  };
}
