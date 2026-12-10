import { api } from '@/lib/api';
import type {
  BillingCycle,
  CommissionConfig,
  FeaturedPromoType,
  FeaturedPromotionRecord,
  MonetizationConfig,
  PaymentMethod,
  PaymentPurpose,
  PaymentStatus,
  PaymentTransaction,
  PromoDiscountConfig,
  ProviderSubscriptionRecord,
  ProviderSubscriptionTierId,
  RevenueCategoryBreakdown,
  RevenueDatePoint,
  RevenueStreamId,
  RevenueSummaryMetrics,
} from '@/types/marketplace';
import type { EmploymentType, JobPublicationRequest } from '@/types/opportunities';

export const REVENUE_STREAM_LABELS: Record<RevenueStreamId, string> = {
  service_commission: 'Service Commissions',
  job_publication: 'Job Publications',
  business_advertising: 'Business Advertising',
  provider_subscription: 'Provider Subscriptions',
  featured_promotion: 'Featured Promotions',
};

export const PAYMENT_PURPOSE_LABELS: Record<PaymentPurpose, string> = {
  service_payment: 'Service Request Payment',
  job_publication: 'Job Vacancy Publication',
  featured_job: 'Featured Job Upgrade',
  business_advertising: 'Business Advertising Package',
  provider_subscription: 'Premium Provider Subscription',
  featured_promotion: 'Featured Listing / Profile Promotion',
};

export const DEFAULT_MONETIZATION_CONFIG: MonetizationConfig = {
  commission: {
    active: true,
    default_rate_percent: 5,
    min_commission_ngn: 200,
    max_commission_ngn: 25000,
    category_overrides: {
      Plumbing: 5,
      Electrical: 5,
      Carpentry: 6,
      'AC & Refrigeration': 6,
      Tailoring: 5,
      'Generator Repair': 6,
    },
    gateway_fee_percent: 1.5,
    gateway_fixed_fee_ngn: 100,
    refund_policy: 'proportional',
    updated_at: '2026-02-20T08:00:00.000Z',
  },
  job_packages: [
    {
      id: 'basic',
      name: 'Basic Community Allowance',
      tagline: 'Admin-approved starter vacancy for local apprentices & shops',
      price_ngn: 0,
      duration_days: 14,
      is_featured: false,
      visibility_label: 'Standard Job Board (14 days)',
      free_allowance_eligible: true,
      active: true,
      highlights: [
        '14-day public job board listing after admin approval',
        'Direct applicant phone & walk-in instructions',
        '100% free for job seekers to browse and contact',
      ],
    },
    {
      id: 'standard',
      name: 'Standard Vacancy',
      tagline: 'Full 30-day listing for active hiring workshops and firms',
      price_ngn: 5000,
      duration_days: 30,
      is_featured: false,
      visibility_label: 'Standard Job Board (30 days)',
      free_allowance_eligible: false,
      active: true,
      highlights: [
        '30-day active placement across Taraba & Nigeria job search',
        'Expiry alerts and instant renewal workflow',
        'Official employer invoice & payment receipt',
      ],
    },
    {
      id: 'featured',
      name: 'Featured Job Boost',
      tagline: 'Highlighted placement above standard vacancies',
      price_ngn: 12000,
      duration_days: 30,
      is_featured: true,
      visibility_label: 'Featured Priority Placement (30 days)',
      free_allowance_eligible: false,
      active: true,
      highlights: [
        'Prominent Featured badge on public & dashboard job boards',
        'Pinned ahead of standard listings for 30 days',
        'Included in category job alerts',
      ],
    },
    {
      id: 'premium',
      name: 'Premium Hiring Pack',
      tagline: 'Maximum 60-day visibility for urgent multi-role hiring',
      price_ngn: 20000,
      duration_days: 60,
      is_featured: true,
      visibility_label: 'Top Featured Job Placement (60 days)',
      free_allowance_eligible: false,
      active: true,
      highlights: [
        '60-day extended run with priority moderation review',
        'Top Featured placement across Jalingo & regional feeds',
        'Zero fees charged to job applicants',
      ],
    },
  ],
  ad_packages: [
    {
      id: 'starter',
      name: 'Starter Storefront',
      tagline: 'Entry visibility for local workshops and supply shops',
      price_ngn: 10000,
      duration_days: 14,
      duration_label: '14 days',
      post_limit: 2,
      visibility_tier: 'standard',
      visibility_rank: 1,
      visibility_label: 'Standard Directory Visibility',
      active: true,
      highlights: [
        'Up to 2 sponsored ad posts per 14-day period',
        'Standard placement in relevant service categories',
        'Admin moderation review & Sponsored label',
      ],
    },
    {
      id: 'growth',
      name: 'Featured Business',
      tagline: 'Higher category placement and extended 30-day window',
      price_ngn: 25000,
      duration_days: 30,
      duration_label: '30 days',
      post_limit: 5,
      visibility_tier: 'featured',
      visibility_rank: 2,
      visibility_label: 'Featured Priority Placement',
      active: true,
      highlights: [
        'Up to 5 sponsored ad posts per 30-day period',
        'Featured priority ranking above Starter listings',
        'Store spotlight badge & invoice history',
      ],
    },
    {
      id: 'spotlight',
      name: 'Top Spotlight Pro',
      tagline: 'Maximum visibility across homepage and category feeds',
      price_ngn: 50000,
      duration_days: 30,
      duration_label: '30 days',
      post_limit: 12,
      visibility_tier: 'spotlight',
      visibility_rank: 3,
      visibility_label: 'Top Homepage & Directory Spotlight',
      active: true,
      highlights: [
        'Up to 12 sponsored ad posts per 30-day period',
        'Top Spotlight placement ahead of lower tiers',
        'Multi-location reach across Taraba & Nigeria',
      ],
    },
  ],
  subscription_plans: [
    {
      id: 'free',
      audience: 'both',
      name: 'Free Plan (Always Available)',
      tagline: 'Essential marketplace tools at zero recurring cost',
      monthly_price_ngn: 0,
      annual_price_ngn: 0,
      commission_still_applies: true,
      active: true,
      benefits: [
        'Create provider profile & list core services for free',
        'Receive customer service requests, chat & send quotations',
        'Eligible for Admin ID Verification badge',
        'Standard service commission applies on completed jobs',
      ],
    },
    {
      id: 'artisan_pro',
      audience: 'artisan',
      name: 'Provider Pro',
      tagline: 'Enhanced portfolio, priority insights & promotional discount',
      monthly_price_ngn: 3500,
      annual_price_ngn: 35000,
      commission_still_applies: true,
      active: true,
      benefits: [
        'Up to 20 portfolio showcase items & extended coverage zones',
        'Downloadable financial statements & quote response templates',
        '20% discount credit on Featured Service promotions',
        'Note: Service transaction commission still applies per job',
      ],
    },
    {
      id: 'business_pro',
      audience: 'business',
      name: 'Business Growth Pro',
      tagline: 'For active trade stores, suppliers & multi-service teams',
      monthly_price_ngn: 8500,
      annual_price_ngn: 85000,
      commission_still_applies: true,
      active: true,
      benefits: [
        'Priority storefront verification & catalog showcase',
        'Consolidated invoice & receipt archive for team bookkeeping',
        '15% discount on Spotlight advertising campaigns',
        'Note: Service transaction commission still applies per job',
      ],
    },
  ],
  featured_promotions: [
    {
      id: 'promo-svc-7',
      name: 'Featured Service Boost (7 Days)',
      promo_type: 'featured_service',
      price_ngn: 4000,
      duration_days: 7,
      placement_label: 'Highlighted in Category Search',
      requires_verified_artisan: true,
      active: true,
      description:
        'Gives one active service a clear Promoted label near the top of matching category searches for 7 days.',
    },
    {
      id: 'promo-art-14',
      name: 'Featured Artisan Spotlight (14 Days)',
      promo_type: 'featured_artisan',
      price_ngn: 7500,
      duration_days: 14,
      placement_label: 'Artisans Directory Spotlight',
      requires_verified_artisan: true,
      active: true,
      description:
        'Promotes your verified artisan profile in the Artisans Directory with a transparent Promoted tag.',
    },
    {
      id: 'promo-cat-30',
      name: 'Category & Location Campaign (30 Days)',
      promo_type: 'category_spotlight',
      price_ngn: 12000,
      duration_days: 30,
      placement_label: 'Jalingo & Regional Category Top Spot',
      requires_verified_artisan: true,
      active: true,
      description:
        'Full 30-day category and local area promotion for verified providers expanding in Taraba & Nigeria.',
    },
  ],
  discounts: [
    {
      id: 'disc-taraba10',
      code: 'TARABA10',
      label: 'Taraba Launch 10% Off Promotions & Packages',
      discount_type: 'percent',
      value: 10,
      valid_from: '2026-01-01',
      valid_to: '2026-12-31',
      max_uses: 500,
      used_count: 14,
      applies_to: ['job_publication', 'featured_job', 'business_advertising', 'featured_promotion'],
      active: true,
    },
    {
      id: 'disc-pro2000',
      code: 'HANDYPRO2K',
      label: '₦2,000 Off Annual Pro Subscriptions',
      discount_type: 'fixed',
      value: 2000,
      valid_from: '2026-01-01',
      valid_to: '2026-12-31',
      max_uses: 200,
      used_count: 4,
      applies_to: ['provider_subscription'],
      active: true,
    },
  ],
  updated_at: '2026-02-20T08:00:00.000Z',
};

export interface CommissionCalculation {
  active: boolean;
  ratePercent: number;
  grossAgreedNgn: number;
  commissionNgn: number;
  netArtisanNgn: number;
  estimatedGatewayFeeNgn: number;
}

/**
 * Dynamically calculates HandyNG's service commission strictly from the mutually agreed final job price.
 * Never calculated on initial proposed budget, pending bookings, or cancelled transactions.
 */
export function calculateServiceCommission(
  agreedAmountNgn: number,
  categoryName?: string | null,
  config: CommissionConfig = DEFAULT_MONETIZATION_CONFIG.commission
): CommissionCalculation {
  const safeAmount = Math.max(0, Math.round(agreedAmountNgn));
  if (!config.active || safeAmount <= 0) {
    return {
      active: config.active,
      ratePercent: 0,
      grossAgreedNgn: safeAmount,
      commissionNgn: 0,
      netArtisanNgn: safeAmount,
      estimatedGatewayFeeNgn: 0,
    };
  }

  let ratePercent = config.default_rate_percent;
  if (categoryName) {
    const normalized = categoryName.trim().toLowerCase();
    const matchedKey = Object.keys(config.category_overrides).find(
      (k) => k.toLowerCase() === normalized || normalized.includes(k.toLowerCase())
    );
    if (matchedKey) {
      ratePercent = config.category_overrides[matchedKey];
    }
  }

  let commissionNgn = Math.round((safeAmount * ratePercent) / 100);
  if (config.min_commission_ngn > 0 && commissionNgn > 0) {
    commissionNgn = Math.max(config.min_commission_ngn, commissionNgn);
  }
  if (config.max_commission_ngn != null && config.max_commission_ngn > 0) {
    commissionNgn = Math.min(config.max_commission_ngn, commissionNgn);
  }
  commissionNgn = Math.min(commissionNgn, safeAmount);

  const estimatedGatewayFeeNgn =
    safeAmount > 0
      ? Math.round((safeAmount * config.gateway_fee_percent) / 100) + config.gateway_fixed_fee_ngn
      : 0;

  return {
    active: true,
    ratePercent,
    grossAgreedNgn: safeAmount,
    commissionNgn,
    netArtisanNgn: Math.max(0, safeAmount - commissionNgn),
    estimatedGatewayFeeNgn,
  };
}

export function applyPromoDiscount(
  baseAmountNgn: number,
  code: string,
  purpose: PaymentPurpose,
  discounts: PromoDiscountConfig[]
): {
  valid: boolean;
  discountNgn: number;
  finalAmountNgn: number;
  matchedDiscount: PromoDiscountConfig | null;
  message: string;
} {
  const trimmed = code.trim().toUpperCase();
  if (!trimmed) {
    return {
      valid: false,
      discountNgn: 0,
      finalAmountNgn: baseAmountNgn,
      matchedDiscount: null,
      message: 'Enter a promo code.',
    };
  }

  const found = discounts.find((d) => d.code.toUpperCase() === trimmed);
  if (!found || !found.active) {
    return {
      valid: false,
      discountNgn: 0,
      finalAmountNgn: baseAmountNgn,
      matchedDiscount: null,
      message: 'Discount code is invalid or inactive.',
    };
  }

  const today = new Date().toISOString().slice(0, 10);
  if (today < found.valid_from || today > found.valid_to) {
    return {
      valid: false,
      discountNgn: 0,
      finalAmountNgn: baseAmountNgn,
      matchedDiscount: null,
      message: 'This discount code has expired or is not yet active.',
    };
  }

  if (found.used_count >= found.max_uses) {
    return {
      valid: false,
      discountNgn: 0,
      finalAmountNgn: baseAmountNgn,
      matchedDiscount: null,
      message: 'This discount code has reached its redemption limit.',
    };
  }

  if (!found.applies_to.includes(purpose)) {
    return {
      valid: false,
      discountNgn: 0,
      finalAmountNgn: baseAmountNgn,
      matchedDiscount: null,
      message: `Code ${found.code} does not apply to ${PAYMENT_PURPOSE_LABELS[purpose]}.`,
    };
  }

  const rawDiscount =
    found.discount_type === 'percent'
      ? Math.round((baseAmountNgn * found.value) / 100)
      : found.value;
  const discountNgn = Math.min(baseAmountNgn, Math.max(0, rawDiscount));

  return {
    valid: true,
    discountNgn,
    finalAmountNgn: Math.max(0, baseAmountNgn - discountNgn),
    matchedDiscount: found,
    message: `Applied ${found.code} (-₦${discountNgn.toLocaleString('en-NG')})`,
  };
}

export function isTransactionPending(status: PaymentStatus): boolean {
  return (
    status === 'pending' ||
    status === 'unpaid' ||
    status === 'awaiting_payment' ||
    status === 'processing' ||
    status === 'payment_verification_pending'
  );
}

/**
 * Computes accurate accounting separation for the Admin Revenue Centre:
 * - Pending, failed, cancelled, and fully refunded transactions NEVER count toward earned revenue.
 * - Partial refunds adjust gross volume and commission/platform revenue proportionally.
 * - Strictly separates Gross Marketplace Volume vs Platform Revenue vs Gateway Charges vs Refunds vs Net Platform Revenue.
 */
export function computeRevenueSummary(
  transactions: PaymentTransaction[],
  options?: {
    streamFilter?: RevenueStreamId | 'all';
    statusFilter?: PaymentStatus | 'all';
    fromDate?: string;
    toDate?: string;
  }
): RevenueSummaryMetrics {
  const filtered = transactions.filter((tx) => {
    if (options?.streamFilter && options.streamFilter !== 'all' && tx.revenue_stream !== options.streamFilter) {
      return false;
    }
    if (options?.statusFilter && options.statusFilter !== 'all' && tx.status !== options.statusFilter) {
      return false;
    }
    const txDay = (tx.paid_at ?? tx.created_at).slice(0, 10);
    if (options?.fromDate && txDay < options.fromDate) return false;
    if (options?.toDate && txDay > options.toDate) return false;
    return true;
  });

  let grossMarketplaceVolumeNgn = 0;
  let totalPlatformRevenueNgn = 0;
  let commissionRevenueNgn = 0;
  let jobPublicationRevenueNgn = 0;
  let businessAdvertisingRevenueNgn = 0;
  let subscriptionRevenueNgn = 0;
  let featuredPromotionRevenueNgn = 0;
  let pendingPaymentsNgn = 0;
  let pendingPaymentsCount = 0;
  let gatewayChargesNgn = 0;
  let refundsNgn = 0;
  let paidCount = 0;
  let failedOrCancelledCount = 0;
  let refundedCount = 0;

  const streamTotals: Record<RevenueStreamId, { revenueNgn: number; count: number }> = {
    service_commission: { revenueNgn: 0, count: 0 },
    job_publication: { revenueNgn: 0, count: 0 },
    business_advertising: { revenueNgn: 0, count: 0 },
    provider_subscription: { revenueNgn: 0, count: 0 },
    featured_promotion: { revenueNgn: 0, count: 0 },
  };

  const statusBuckets = new Map<string, { label: string; amountNgn: number; count: number }>();
  const categoryBuckets = new Map<string, RevenueCategoryBreakdown>();
  const monthBuckets = new Map<string, RevenueDatePoint>();

  for (const tx of filtered) {
    const statusBucketKey = isTransactionPending(tx.status)
      ? 'pending'
      : tx.status === 'paid'
        ? 'paid'
        : tx.status === 'partially_refunded' || tx.status === 'refunded'
          ? 'refunded'
          : 'failed_cancelled';

    const statusLabelMap: Record<string, string> = {
      paid: 'Paid & Confirmed',
      pending: 'Pending / Awaiting Verification',
      refunded: 'Refunded / Partial Refund',
      failed_cancelled: 'Failed & Cancelled',
    };

    const existingBucket = statusBuckets.get(statusBucketKey) ?? {
      label: statusLabelMap[statusBucketKey],
      amountNgn: 0,
      count: 0,
    };
    existingBucket.amountNgn += tx.amount_ngn;
    existingBucket.count += 1;
    statusBuckets.set(statusBucketKey, existingBucket);

    if (isTransactionPending(tx.status)) {
      pendingPaymentsNgn += tx.amount_ngn;
      pendingPaymentsCount += 1;
      continue;
    }

    if (tx.status === 'failed' || tx.status === 'cancelled') {
      failedOrCancelledCount += 1;
      continue;
    }

    if (tx.status === 'refunded') {
      refundedCount += 1;
      refundsNgn += tx.refunded_amount_ngn ?? tx.amount_ngn;
      continue;
    }

    // Paid or partially_refunded
    const grossOriginal = tx.amount_ngn;
    const refundedAmt =
      tx.status === 'partially_refunded'
        ? Math.min(grossOriginal, Math.max(0, tx.refunded_amount_ngn ?? 0))
        : 0;
    const retainedRatio = grossOriginal > 0 ? Math.max(0, (grossOriginal - refundedAmt) / grossOriginal) : 1;

    if (tx.status === 'partially_refunded') {
      refundedCount += 1;
      refundsNgn += refundedAmt;
    } else {
      paidCount += 1;
    }

    const retainedGross = Math.round(grossOriginal * retainedRatio);
    const earnedPlatformRev = Math.round(tx.platform_fee_ngn * retainedRatio);
    const gatewayCost = tx.gateway_charge_ngn ?? 0;

    grossMarketplaceVolumeNgn += retainedGross;
    totalPlatformRevenueNgn += earnedPlatformRev;
    gatewayChargesNgn += gatewayCost;

    if (tx.revenue_stream === 'service_commission') commissionRevenueNgn += earnedPlatformRev;
    else if (tx.revenue_stream === 'job_publication') jobPublicationRevenueNgn += earnedPlatformRev;
    else if (tx.revenue_stream === 'business_advertising') businessAdvertisingRevenueNgn += earnedPlatformRev;
    else if (tx.revenue_stream === 'provider_subscription') subscriptionRevenueNgn += earnedPlatformRev;
    else if (tx.revenue_stream === 'featured_promotion') featuredPromotionRevenueNgn += earnedPlatformRev;

    streamTotals[tx.revenue_stream].revenueNgn += earnedPlatformRev;
    streamTotals[tx.revenue_stream].count += 1;

    const catKey = tx.category_label || REVENUE_STREAM_LABELS[tx.revenue_stream];
    const catRow = categoryBuckets.get(catKey) ?? {
      category: catKey,
      platformRevenueNgn: 0,
      grossVolumeNgn: 0,
      transactionCount: 0,
    };
    catRow.platformRevenueNgn += earnedPlatformRev;
    catRow.grossVolumeNgn += retainedGross;
    catRow.transactionCount += 1;
    categoryBuckets.set(catKey, catRow);

    const dateIso = tx.paid_at ?? tx.created_at;
    const monthKey = dateIso.slice(0, 7);
    const dateObj = new Date(dateIso);
    const monthLabel = Number.isNaN(dateObj.getTime())
      ? monthKey
      : dateObj.toLocaleDateString('en-NG', { month: 'short', year: '2-digit' });

    const point = monthBuckets.get(monthKey) ?? {
      dateKey: monthKey,
      label: monthLabel,
      platformRevenueNgn: 0,
      grossVolumeNgn: 0,
      commissionRevenueNgn: 0,
      packageRevenueNgn: 0,
    };
    point.platformRevenueNgn += earnedPlatformRev;
    point.grossVolumeNgn += retainedGross;
    if (tx.revenue_stream === 'service_commission') {
      point.commissionRevenueNgn += earnedPlatformRev;
    } else {
      point.packageRevenueNgn += earnedPlatformRev;
    }
    monthBuckets.set(monthKey, point);
  }

  const netPlatformRevenueNgn = Math.max(0, totalPlatformRevenueNgn - gatewayChargesNgn);

  const byStream = (Object.keys(streamTotals) as RevenueStreamId[])
    .map((stream) => ({
      stream,
      label: REVENUE_STREAM_LABELS[stream],
      revenueNgn: streamTotals[stream].revenueNgn,
      sharePercent:
        totalPlatformRevenueNgn > 0
          ? Math.round((streamTotals[stream].revenueNgn / totalPlatformRevenueNgn) * 100)
          : 0,
      count: streamTotals[stream].count,
    }))
    .sort((a, b) => b.revenueNgn - a.revenueNgn);

  const byStatus = Array.from(statusBuckets.entries()).map(([status, val]) => ({
    status,
    ...val,
  }));

  const byCategory = Array.from(categoryBuckets.values()).sort(
    (a, b) => b.platformRevenueNgn - a.platformRevenueNgn
  );

  const timeSeries = Array.from(monthBuckets.values()).sort((a, b) =>
    a.dateKey.localeCompare(b.dateKey)
  );

  return {
    grossMarketplaceVolumeNgn,
    totalPlatformRevenueNgn,
    commissionRevenueNgn,
    jobPublicationRevenueNgn,
    businessAdvertisingRevenueNgn,
    subscriptionRevenueNgn,
    featuredPromotionRevenueNgn,
    pendingPaymentsNgn,
    pendingPaymentsCount,
    gatewayChargesNgn,
    refundsNgn,
    netPlatformRevenueNgn,
    paidCount,
    failedOrCancelledCount,
    refundedCount,
    byStream,
    byStatus,
    byCategory,
    timeSeries,
  };
}

// ── API Client Functions ───────────────────────────────────────

export async function fetchMonetizationConfig(): Promise<MonetizationConfig> {
  try {
    const res = await api.get<MonetizationConfig>('/api/v1/monetization/config');
    return res.data;
  } catch {
    return DEFAULT_MONETIZATION_CONFIG;
  }
}

export async function updateMonetizationConfig(
  token: string,
  config: MonetizationConfig
): Promise<{ config: MonetizationConfig; message: string }> {
  const res = await api.patch<MonetizationConfig>('/api/v1/admin/monetization/config', config, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    config: res.data,
    message: res.message || 'Monetization pricing configuration updated.',
  };
}

export async function createCheckoutIntent(
  token: string,
  input: {
    purpose: PaymentPurpose;
    reference_id?: string | null;
    title: string;
    category_label: string;
    base_amount_ngn: number;
    method: PaymentMethod;
    discount_code?: string;
    payment_reference_note?: string;
    artisan_id?: string | null;
    artisan_name?: string | null;
  }
): Promise<{ transaction: PaymentTransaction; message: string }> {
  const res = await api.post<PaymentTransaction>('/api/v1/payments/intents', input, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    transaction: res.data,
    message: res.message || 'Payment invoice created. Awaiting gateway or admin confirmation.',
  };
}

export async function fetchMyPaymentTransactions(token: string): Promise<PaymentTransaction[]> {
  const res = await api.get<PaymentTransaction[]>('/api/v1/payments/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function fetchMySubscriptionWorkspace(token: string): Promise<{
  current: ProviderSubscriptionRecord | null;
  history: ProviderSubscriptionRecord[];
  plans: MonetizationConfig['subscription_plans'];
  payments: PaymentTransaction[];
}> {
  const res = await api.get<{
    current: ProviderSubscriptionRecord | null;
    history: ProviderSubscriptionRecord[];
    plans: MonetizationConfig['subscription_plans'];
    payments: PaymentTransaction[];
  }>('/api/v1/subscriptions/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function requestSubscriptionPlan(
  token: string,
  input: {
    plan_id: ProviderSubscriptionTierId;
    billing_cycle: BillingCycle;
    subscriber_type: 'artisan' | 'business';
    method: PaymentMethod;
    payment_reference?: string;
    discount_code?: string;
  }
): Promise<{ subscription: ProviderSubscriptionRecord; message: string }> {
  const res = await api.post<ProviderSubscriptionRecord>('/api/v1/subscriptions/change', input, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    subscription: res.data,
    message: res.message || 'Subscription updated.',
  };
}

export async function cancelMySubscription(
  token: string
): Promise<{ subscription: ProviderSubscriptionRecord; message: string }> {
  const res = await api.post<ProviderSubscriptionRecord>(
    '/api/v1/subscriptions/cancel',
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    subscription: res.data,
    message: res.message || 'Subscription cancelled.',
  };
}

export async function fetchMyFeaturedPromotions(token: string): Promise<{
  promotions: FeaturedPromotionRecord[];
  packages: MonetizationConfig['featured_promotions'];
  artisan_verified: boolean;
}> {
  const res = await api.get<{
    promotions: FeaturedPromotionRecord[];
    packages: MonetizationConfig['featured_promotions'];
    artisan_verified: boolean;
  }>('/api/v1/promotions/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function requestFeaturedPromotion(
  token: string,
  input: {
    package_id: string;
    promo_type: FeaturedPromoType;
    target_service_id?: string | null;
    target_service_name?: string | null;
    target_category?: string | null;
    target_location: string;
    method: PaymentMethod;
    payment_reference?: string;
    discount_code?: string;
  }
): Promise<{ promotion: FeaturedPromotionRecord; message: string }> {
  const res = await api.post<FeaturedPromotionRecord>('/api/v1/promotions/request', input, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    promotion: res.data,
    message: res.message || 'Promotion request submitted.',
  };
}

export async function fetchActivePromotions(): Promise<FeaturedPromotionRecord[]> {
  try {
    const res = await api.get<FeaturedPromotionRecord[]>('/api/v1/promotions/active');
    return Array.isArray(res.data) ? res.data : [];
  } catch {
    return [];
  }
}

export async function fetchEmployerVacanciesWorkspace(token: string): Promise<{
  requests: JobPublicationRequest[];
  packages: MonetizationConfig['job_packages'];
  invoices: PaymentTransaction[];
}> {
  const res = await api.get<{
    requests: JobPublicationRequest[];
    packages: MonetizationConfig['job_packages'];
    invoices: PaymentTransaction[];
  }>('/api/v1/employer/vacancies', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function submitEmployerVacancy(
  token: string,
  input: {
    employer_name: string;
    title: string;
    category: string;
    location: string;
    employment_type: EmploymentType;
    salary_range: string;
    expires_at?: string | null;
    description: string;
    requirements: string[];
    contact_phone: string;
    contact_email?: string | null;
    contact_instructions: string;
    package_id: 'basic' | 'standard' | 'featured' | 'premium';
    method: PaymentMethod;
    payment_reference?: string;
    discount_code?: string;
  }
): Promise<{ request: JobPublicationRequest; transaction: PaymentTransaction | null; message: string }> {
  const res = await api.post<{
    request: JobPublicationRequest;
    transaction: PaymentTransaction | null;
  }>('/api/v1/employer/vacancies', input, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    ...res.data,
    message: res.message || 'Vacancy submitted for admin review.',
  };
}

export async function promoteOrRenewEmployerVacancy(
  token: string,
  jobRequestId: string,
  input: {
    package_id: 'basic' | 'standard' | 'featured' | 'premium';
    method: PaymentMethod;
    payment_reference?: string;
    discount_code?: string;
  }
): Promise<{ request: JobPublicationRequest; message: string }> {
  const res = await api.post<JobPublicationRequest>(
    `/api/v1/employer/vacancies/${encodeURIComponent(jobRequestId)}/renew`,
    input,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    request: res.data,
    message: res.message || 'Vacancy package updated.',
  };
}

export async function fetchAdminRevenueWorkspace(token: string): Promise<{
  transactions: PaymentTransaction[];
  summary: RevenueSummaryMetrics;
  config: MonetizationConfig;
}> {
  const res = await api.get<{
    transactions: PaymentTransaction[];
    summary: RevenueSummaryMetrics;
    config: MonetizationConfig;
  }>('/api/v1/admin/revenue', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function moderateAdminPaymentTransaction(
  token: string,
  txId: string,
  payload: {
    status: PaymentStatus;
    refunded_amount_ngn?: number;
    notes?: string;
  }
): Promise<{ transaction: PaymentTransaction; message: string }> {
  const res = await api.patch<PaymentTransaction>(
    `/api/v1/admin/payments/${encodeURIComponent(txId)}`,
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    transaction: res.data,
    message: res.message || 'Payment status updated.',
  };
}

export async function fetchArtisanEarningsWorkspace(token: string): Promise<{
  completedJobsCount: number;
  grossServiceValueNgn: number;
  commissionDeductionsNgn: number;
  netSettledEarningsNgn: number;
  pendingSettlementNgn: number;
  defaultCommissionRate: number;
  transactions: PaymentTransaction[];
}> {
  const res = await api.get<{
    completedJobsCount: number;
    grossServiceValueNgn: number;
    commissionDeductionsNgn: number;
    netSettledEarningsNgn: number;
    pendingSettlementNgn: number;
    defaultCommissionRate: number;
    transactions: PaymentTransaction[];
  }>('/api/v1/artisan/earnings', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export function downloadCsvFile(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
