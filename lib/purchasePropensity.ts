export interface PurchaseHistoryOrder {
  user_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  total_price: number | null;
  status: string | null;
  created_at: string;
}

export interface PurchaseConsent {
  user_id: string;
  personalization: boolean;
  marketing: boolean;
}

export type PurchaseIntentBand = 'High' | 'Moderate' | 'Low';

export interface ScoredPurchaseCustomer {
  reference: string;
  name: string;
  maskedPhone: string | null;
  score: number;
  band: PurchaseIntentBand;
  historyCoverage: 'High' | 'Moderate' | 'Limited';
  orderCount: number;
  historicalSpend: number;
  averageBasket: number | null;
  lastOrderAt: string;
  marketingConsented: boolean;
  signals: string[];
}

export interface PurchaseIntentInsights {
  available: boolean;
  reason?: string;
  scoredCustomers: number;
  customerRowsAvailable: boolean;
  customers: ScoredPurchaseCustomer[];
  validation: {
    windowDays: number;
    minimumSampleSize: number;
    bands: Array<{
      band: PurchaseIntentBand;
      sampleSize: number | null;
      purchases: number | null;
      purchaseRate: number | null;
    }>;
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;
const COMPLETED_STATUSES = new Set(['paid', 'delivered', 'completed']);
const BANDS: PurchaseIntentBand[] = ['High', 'Moderate', 'Low'];
const MINIMUM_VALIDATION_SAMPLE = 10;

function isCompletedOrder(order: PurchaseHistoryOrder): boolean {
  return COMPLETED_STATUSES.has((order.status || '').trim().toLowerCase());
}

function ageInDays(date: string, referenceTime: number): number | null {
  const timestamp = Date.parse(date);
  if (!Number.isFinite(timestamp) || timestamp > referenceTime) return null;
  return Math.floor((referenceTime - timestamp) / DAY_MS);
}

export function scorePurchaseIntent(
  orders: PurchaseHistoryOrder[],
  evaluatedAt: Date
): { score: number; band: PurchaseIntentBand; historyCoverage: ScoredPurchaseCustomer['historyCoverage']; signals: string[] } | null {
  const referenceTime = evaluatedAt.getTime();
  const completed = orders.filter(order =>
    isCompletedOrder(order) && ageInDays(order.created_at, referenceTime) !== null
  );
  if (completed.length === 0) return null;

  const datedCompleted = completed
    .map(order => ({ order, age: ageInDays(order.created_at, referenceTime) }))
    .filter((entry): entry is { order: PurchaseHistoryOrder; age: number } => entry.age !== null)
    .sort((left, right) => left.age - right.age);
  const latestOrder = datedCompleted[0];
  if (!latestOrder) return null;

  const recencyPoints = latestOrder.age <= 7 ? 45
    : latestOrder.age <= 30 ? 35
      : latestOrder.age <= 60 ? 25
        : latestOrder.age <= 90 ? 15 : 5;
  const frequencyPoints = completed.length >= 4 ? 35
    : completed.length === 3 ? 25
      : completed.length === 2 ? 15 : 0;
  const repeatPoints = completed.length >= 2 ? 20 : 0;
  const score = recencyPoints + frequencyPoints + repeatPoints;
  const band: PurchaseIntentBand = score >= 70 ? 'High' : score >= 40 ? 'Moderate' : 'Low';
  const signals = [
    latestOrder.age === 0 ? 'Ordered today' : `Last order ${latestOrder.age} days ago`,
    `${completed.length} completed order${completed.length === 1 ? '' : 's'} in the analysis window`
  ];
  if (completed.length >= 2) signals.push('Repeat buyer');

  return {
    score,
    band,
    historyCoverage: completed.length >= 4 ? 'High' : completed.length >= 2 ? 'Moderate' : 'Limited',
    signals
  };
}

function maskPhone(phone: string | null): string | null {
  const digits = phone?.replace(/\D/g, '') || '';
  return digits.length >= 4 ? `••• ${digits.slice(-4)}` : null;
}

function summarizeCustomer(
  userId: string,
  orders: PurchaseHistoryOrder[],
  evaluatedAt: Date,
  marketingConsented: boolean
): ScoredPurchaseCustomer | null {
  const score = scorePurchaseIntent(orders, evaluatedAt);
  if (!score) return null;

  const completed = orders.filter(order =>
    isCompletedOrder(order) && ageInDays(order.created_at, evaluatedAt.getTime()) !== null
  );
  const spend = completed.reduce((sum, order) => sum + Math.max(0, Number(order.total_price) || 0), 0);
  const baskets = completed
    .map(order => Number(order.total_price) || 0)
    .filter(amount => Number.isFinite(amount) && amount > 0);
  const latest = completed
    .filter(order => Number.isFinite(Date.parse(order.created_at)))
    .sort((left, right) => Date.parse(right.created_at) - Date.parse(left.created_at))[0];

  return {
    reference: userId,
    name: latest?.customer_name?.trim() || 'Customer',
    maskedPhone: maskPhone(latest?.customer_phone || null),
    ...score,
    orderCount: completed.length,
    historicalSpend: spend,
    averageBasket: baskets.length > 0 ? spend / baskets.length : null,
    lastOrderAt: latest?.created_at || '',
    marketingConsented
  };
}

export function buildPurchaseIntentInsights(
  orders: PurchaseHistoryOrder[],
  consentRows: PurchaseConsent[],
  now: Date,
  includeCustomerRows: boolean
): PurchaseIntentInsights {
  const consentByUserId = new Map(
    consentRows
      .filter(consent => consent.personalization === true)
      .map(consent => [consent.user_id, consent])
  );
  const start = now.getTime() - 180 * DAY_MS;
  const currentOrdersByUser = new Map<string, PurchaseHistoryOrder[]>();

  for (const order of orders) {
    if (!order.user_id || !consentByUserId.has(order.user_id) || !isCompletedOrder(order)) continue;
    const timestamp = Date.parse(order.created_at);
    if (!Number.isFinite(timestamp) || timestamp < start || timestamp > now.getTime()) continue;
    const customerOrders = currentOrdersByUser.get(order.user_id) || [];
    customerOrders.push(order);
    currentOrdersByUser.set(order.user_id, customerOrders);
  }

  const customers = [...currentOrdersByUser.entries()]
    .map(([userId, customerOrders]) => summarizeCustomer(
      userId,
      customerOrders,
      now,
      consentByUserId.get(userId)?.marketing === true
    ))
    .filter((customer): customer is ScoredPurchaseCustomer => customer !== null)
    .sort((left, right) => right.score - left.score || right.lastOrderAt.localeCompare(left.lastOrderAt));

  const validationStart = now.getTime() - 30 * DAY_MS;
  const featureStart = now.getTime() - 180 * DAY_MS;
  const featureOrdersByUser = new Map<string, PurchaseHistoryOrder[]>();
  const outcomeUsers = new Set<string>();

  for (const order of orders) {
    if (!order.user_id || !consentByUserId.has(order.user_id) || !isCompletedOrder(order)) continue;
    const timestamp = Date.parse(order.created_at);
    if (!Number.isFinite(timestamp)) continue;
    if (timestamp >= featureStart && timestamp < validationStart) {
      const customerOrders = featureOrdersByUser.get(order.user_id) || [];
      customerOrders.push(order);
      featureOrdersByUser.set(order.user_id, customerOrders);
    } else if (timestamp >= validationStart && timestamp <= now.getTime()) {
      outcomeUsers.add(order.user_id);
    }
  }

  const validationByBand = new Map<PurchaseIntentBand, { sampleSize: number; purchases: number }>(
    BANDS.map(band => [band, { sampleSize: 0, purchases: 0 }])
  );
  for (const [userId, customerOrders] of featureOrdersByUser) {
    const prediction = scorePurchaseIntent(customerOrders, new Date(validationStart));
    if (!prediction) continue;
    const validation = validationByBand.get(prediction.band)!;
    validation.sampleSize += 1;
    if (outcomeUsers.has(userId)) validation.purchases += 1;
  }

  const validationBands = BANDS.map(band => {
    const result = validationByBand.get(band)!;
    const sampleAvailable = result.sampleSize >= MINIMUM_VALIDATION_SAMPLE;
    return {
      band,
      sampleSize: sampleAvailable ? result.sampleSize : null,
      purchases: sampleAvailable ? result.purchases : null,
      purchaseRate: sampleAvailable ? result.purchases / result.sampleSize * 100 : null
    };
  });

  return {
    available: true,
    scoredCustomers: customers.length,
    customerRowsAvailable: includeCustomerRows,
    customers: includeCustomerRows ? customers.slice(0, 50) : [],
    validation: {
      windowDays: 30,
      minimumSampleSize: MINIMUM_VALIDATION_SAMPLE,
      bands: validationBands
    }
  };
}
