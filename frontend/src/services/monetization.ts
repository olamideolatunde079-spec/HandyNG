import { api } from '@/lib/api';
import type {
  ArtisanSubscriptionStatus,
  ArtisanVisibilityStatus,
  BillingCycle,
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
  artisan_subscription: 'Artisan Subscriptions',
  artisan_promotion: 'Service Visibility & Promotions',
  employer_vacancy: 'Employer Vacancy Fees',
  featured_job: 'Featured Job Listings',
  job_seeker_visibility: 'Job-Seeker Visibility',
  business_advertising: 'Business Advertising',
};

export const PAYMENT_PURPOSE_LABELS: Record<PaymentPurpose, string> = {
  provider_subscription: 'Artisan Subscription Plan',
  featured_promotion: 'Service Visibility & Promotion',
  job_publication: 'Employer Vacancy Publication',
  featured_job: 'Featured Job Upgrade',
  job_seeker_visibility: 'Job-Seeker Visibility Boost',
  business_advertising: 'Business Advertising Package',
};

export function mapPurposeToRevenueStream(purpose: PaymentPurpose): RevenueStreamId {
  switch (purpose) {
    case 'provider_subscription':
      return 'artisan_subscription';
    case 'featured_promotion':
      return 'artisan_promotion';
    case 'job_publication':
      return 'employer_vacancy';
    case 'featured_job':
      return 'featured_job';
    case 'job_seeker_visibility':
      return 'job_seeker_visibility';
    case 'business_advertising':
      return 'business_advertising';
  }
}

export const DEFAULT_MONETIZATION_CONFIG: MonetizationConfig = {
  gateway: {
    online_gateway_enabled: true,
    gateway_provider_label: 'Online Checkout (Paystack / Flutterwave Pending Setup)',
    manual_transfer_enabled: true,
    manual_bank_name: 'Zenith Bank Plc',
    manual_account_number: '1014829305',
    manual_account_name: 'HandyNG Marketplace Technologies Ltd',
    gateway_fee_percent: 1.5,
    gateway_fixed_fee_ngn: 100,
    refund_policy: 'proportional',
    updated_at: '2026-02-20T08:00:00.000Z',
  },
  rules: {
    trial_enabled: true,
    trial_duration_days: 30,
    trial_eligible_new_providers_only: true,
    pre_expiry_warning_days: 5,
    hide_expired_artisan_listings: true,
    preserve_expired_artisan_data: true,
    require_verified_for_featured: true,
    max_free_job_posts_per_employer: 1,
    require_admin_review_before_job_publish: true,
    require_admin_review_before_ad_publish: true,
    updated_at: '2026-02-20T08:00:00.000Z',
  },
  subscription_plans: [
    {
      id: 'trial',
      audience: 'artisan',
      name: 'New Provider Trial',
      tagline: 'One month free for eligible new service providers',
      monthly_price_ngn: 0,
      annual_price_ngn: 0,
      duration_days: 30,
      is_trial: true,
      visibility_level: 'standard',
      promotional_label: null,
      max_active_services: 5,
      active: true,
      benefits: [
        '1 month (30 days) free for eligible new providers',
        'Publish eligible service listings with clear trial start & expiry dates',
        'Standard discovery visibility & direct customer contact',
        'Settle all customer jobs directly — zero HandyNG job commissions',
      ],
    },
    {
      id: 'basic',
      audience: 'artisan',
      name: 'Basic Provider',
      tagline: 'Active service listings and standard marketplace discovery',
      monthly_price_ngn: 1000,
      annual_price_ngn: 10000,
      duration_days: 30,
      is_trial: false,
      visibility_level: 'standard',
      promotional_label: null,
      max_active_services: 10,
      active: true,
      benefits: [
        'Active service listings across Jalingo, Taraba & Nigeria',
        'Standard discovery visibility in category & artisan search',
        'Standard verified provider profile & customer reviews',
        'Direct customer enquiries, negotiation, and offline settlement',
      ],
    },
    {
      id: 'featured',
      audience: 'artisan',
      name: 'Featured Provider',
      tagline: 'Increased discovery visibility and featured placement',
      monthly_price_ngn: 3000,
      annual_price_ngn: 30000,
      duration_days: 30,
      is_trial: false,
      visibility_level: 'featured',
      promotional_label: 'Featured',
      max_active_services: 25,
      active: true,
      benefits: [
        'Priority placement above standard listings in relevant categories',
        'Transparent Featured Provider badge on directory & profile cards',
        'Expanded listing capacity & detailed listing analytics',
        'Zero service commissions — keep 100% of your agreed job fee',
      ],
    },
  ],
  featured_promotions: [
    {
      id: 'promo-svc-7',
      name: 'Category Service Boost (7 Days)',
      promo_type: 'featured_service',
      price_ngn: 1500,
      duration_days: 7,
      placement_label: 'Highlighted in Category Search',
      requires_verified_artisan: true,
      active: true,
      description:
        'Places one active service near the top of matching category searches with a Promoted label for 7 days. Increases exposure; customer enquiries depend on demand and profile quality.',
    },
    {
      id: 'promo-art-14',
      name: 'Taraba Directory Spotlight (14 Days)',
      promo_type: 'featured_artisan',
      price_ngn: 3000,
      duration_days: 14,
      placement_label: 'Artisans Directory Spotlight',
      requires_verified_artisan: true,
      active: true,
      description:
        'Highlights your active provider profile in your selected LGA and trade category for 14 days with a clear Promoted label.',
    },
    {
      id: 'promo-cat-30',
      name: 'Local Area Campaign (30 Days)',
      promo_type: 'category_spotlight',
      price_ngn: 5500,
      duration_days: 30,
      placement_label: 'Jalingo & Taraba Category Top Spot',
      requires_verified_artisan: true,
      active: true,
      description:
        'Full 30-day category and location visibility boost across Jalingo and surrounding Taraba LGAs for active providers.',
    },
  ],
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
        '14-day member job board listing after admin content review',
        'Direct applicant phone & walk-in instructions',
        '100% free for job seekers to browse and contact employers',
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
        'Published once payment & admin review are both confirmed',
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
        'Prominent Featured badge on authenticated job boards',
        'Pinned ahead of standard listings for 30 days',
        'Higher visibility in candidate searches',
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
        'Direct candidate contact & invoice tracking',
      ],
    },
  ],
  job_seeker_packages: [
    {
      id: 'js_standard_free',
      name: 'Standard Seeker Profile',
      tagline: 'Free job browsing and standard employer discoverability',
      price_ngn: 0,
      duration_days: 365,
      visibility_level: 'standard',
      badge_label: null,
      active: true,
      benefits: [
        'Browse all active job vacancies and employer contacts for free',
        'Create a skills profile visible to employers when enabled',
        'Apply or contact hiring workshops directly at no cost',
      ],
    },
    {
      id: 'js_featured_14',
      name: 'Featured Candidate (14 Days)',
      tagline: 'Optional visibility boost in employer candidate searches',
      price_ngn: 1000,
      duration_days: 14,
      visibility_level: 'featured',
      badge_label: 'Featured Candidate',
      active: true,
      benefits: [
        'Priority placement when employers search discoverable candidates',
        'Featured Candidate label on your skills profile for 14 days',
        'Note: Increases profile visibility; employment depends on employer selection',
      ],
    },
    {
      id: 'js_featured_30',
      name: 'Featured Candidate (30 Days)',
      tagline: 'Extended 30-day priority visibility for active job seekers',
      price_ngn: 1800,
      duration_days: 30,
      visibility_level: 'featured',
      badge_label: 'Featured Candidate',
      active: true,
      benefits: [
        '30-day priority placement across Taraba employer searches',
        'Featured Candidate badge on your public-to-employers profile',
        'No guarantee of job placement — settle employment terms directly',
      ],
    },
  ],
  ad_packages: [
    {
      id: 'starter',
      name: 'Basic Business Ad',
      tagline: 'Monthly local storefront and trade supply visibility',
      price_ngn: 7000,
      duration_days: 30,
      duration_label: '30 days',
      post_limit: 3,
      visibility_tier: 'standard',
      visibility_rank: 1,
      visibility_label: 'Standard Directory Visibility',
      active: true,
      highlights: [
        'Up to 3 sponsored ad posts per 30-day period',
        'Standard placement in relevant categories across Jalingo & Taraba',
        'Supports online gateway checkout or manual transfer verification',
      ],
    },
    {
      id: 'growth',
      name: 'Featured Business',
      tagline: 'Higher category placement and extended store spotlight',
      price_ngn: 15000,
      duration_days: 30,
      duration_label: '30 days',
      post_limit: 6,
      visibility_tier: 'featured',
      visibility_rank: 2,
      visibility_label: 'Featured Priority Placement',
      active: true,
      highlights: [
        'Up to 6 sponsored ad posts per 30-day period',
        'Featured priority ranking above Basic listings',
        'Store spotlight badge & invoice history',
      ],
    },
    {
      id: 'spotlight',
      name: 'Top Spotlight Pro',
      tagline: 'Maximum placement across member discovery & category feeds',
      price_ngn: 30000,
      duration_days: 30,
      duration_label: '30 days',
      post_limit: 12,
      visibility_tier: 'spotlight',
      visibility_rank: 3,
      visibility_label: 'Top Directory Spotlight',
      active: true,
      highlights: [
        'Up to 12 sponsored ad posts per 30-day period',
        'Top Spotlight placement ahead of lower tiers',
        'Multi-location reach across Taraba & Nigeria',
      ],
    },
  ],
  discounts: [
    {
      id: 'disc-taraba10',
      code: 'TARABA10',
      label: 'Taraba Launch 10% Off Subscriptions, Ads & Promotions',
      discount_type: 'percent',
      value: 10,
      valid_from: '2026-01-01',
      valid_to: '2026-12-31',
      max_uses: 500,
      used_count: 14,
      applies_to: [
        'provider_subscription',
        'featured_promotion',
        'job_publication',
        'featured_job',
        'job_seeker_visibility',
        'business_advertising',
      ],
      active: true,
    },
    {
      id: 'disc-biz1500',
      code: 'BIZSTART1500',
      label: '₦1,500 Off Featured Business Advertising',
      discount_type: 'fixed',
      value: 1500,
      valid_from: '2026-01-01',
      valid_to: '2026-12-31',
      max_uses: 200,
      used_count: 4,
      applies_to: ['business_advertising'],
      active: true,
    },
  ],
  updated_at: '2026-02-20T08:00:00.000Z',
};

/**
 * Computes effective artisan subscription & visibility status, strictly separating
 * subscription lifecycle from public discovery visibility.
 */
export function resolveArtisanSubscriptionState(
  record: ProviderSubscriptionRecord | null | undefined,
  warningDays = 5
): {
  subscriptionStatus: ArtisanSubscriptionStatus;
  visibilityStatus: ArtisanVisibilityStatus;
  daysRemaining: number | null;
  isDiscoveryEligible: boolean;
  isFeatured: boolean;
} {
  if (!record) {
    return {
      subscriptionStatus: 'not_subscribed',
      visibilityStatus: 'hidden_expired',
      daysRemaining: null,
      isDiscoveryEligible: false,
      isFeatured: false,
    };
  }

  if (record.status === 'awaiting_payment' || record.status === 'payment_verification_pending') {
    return {
      subscriptionStatus: record.status,
      visibilityStatus: 'hidden_expired',
      daysRemaining: null,
      isDiscoveryEligible: false,
      isFeatured: false,
    };
  }

  const now = Date.now();
  const expiresMs = new Date(record.expires_at).getTime();
  const daysRemaining = Number.isNaN(expiresMs)
    ? null
    : Math.ceil((expiresMs - now) / 86_400_000);

  if (
    record.status === 'expired' ||
    record.status === 'cancelled' ||
    (daysRemaining !== null && daysRemaining <= 0)
  ) {
    return {
      subscriptionStatus: record.status === 'cancelled' ? 'cancelled' : 'expired',
      visibilityStatus: 'hidden_expired',
      daysRemaining: 0,
      isDiscoveryEligible: false,
      isFeatured: false,
    };
  }

  const isFeatured = record.plan_id === 'featured';
  const visibilityStatus: ArtisanVisibilityStatus = isFeatured ? 'featured' : 'standard';

  if (daysRemaining !== null && daysRemaining <= warningDays) {
    return {
      subscriptionStatus: 'expiring_soon',
      visibilityStatus,
      daysRemaining,
      isDiscoveryEligible: true,
      isFeatured,
    };
  }

  return {
    subscriptionStatus: record.is_trial ? 'trial_active' : 'active',
    visibilityStatus,
    daysRemaining,
    isDiscoveryEligible: true,
    isFeatured,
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
 * Computes accurate accounting separation for the Admin Revenue Centre across
 * HandyNG's 6 platform-billed revenue streams.
 * - Pending, awaiting verification, failed, cancelled, and fully refunded transactions NEVER count toward earned revenue.
 */
export function computeRevenueSummary(
  transactions: PaymentTransaction[],
  options?: {
    streamFilter?: RevenueStreamId | 'all';
    statusFilter?: PaymentStatus | 'all';
    channelFilter?: 'all' | 'online_gateway' | 'manual_transfer';
    fromDate?: string;
    toDate?: string;
  }
): RevenueSummaryMetrics {
  const filtered = transactions.filter((tx) => {
    if (
      options?.streamFilter &&
      options.streamFilter !== 'all' &&
      tx.revenue_stream !== options.streamFilter
    ) {
      return false;
    }
    if (
      options?.statusFilter &&
      options.statusFilter !== 'all' &&
      tx.status !== options.statusFilter
    ) {
      return false;
    }
    if (
      options?.channelFilter &&
      options.channelFilter !== 'all' &&
      tx.payment_channel !== options.channelFilter
    ) {
      return false;
    }
    const txDay = (tx.paid_at ?? tx.created_at).slice(0, 10);
    if (options?.fromDate && txDay < options.fromDate) return false;
    if (options?.toDate && txDay > options.toDate) return false;
    return true;
  });

  let totalPlatformRevenueNgn = 0;
  let artisanSubscriptionRevenueNgn = 0;
  let artisanPromotionRevenueNgn = 0;
  let employerVacancyRevenueNgn = 0;
  let featuredJobRevenueNgn = 0;
  let jobSeekerVisibilityRevenueNgn = 0;
  let businessAdvertisingRevenueNgn = 0;
  let onlineRevenueNgn = 0;
  let manualRevenueNgn = 0;
  let pendingPaymentsNgn = 0;
  let pendingPaymentsCount = 0;
  let gatewayChargesNgn = 0;
  let refundsNgn = 0;
  let paidCount = 0;
  let failedOrCancelledCount = 0;
  let refundedCount = 0;

  const streamTotals: Record<RevenueStreamId, { revenueNgn: number; count: number }> = {
    artisan_subscription: { revenueNgn: 0, count: 0 },
    artisan_promotion: { revenueNgn: 0, count: 0 },
    employer_vacancy: { revenueNgn: 0, count: 0 },
    featured_job: { revenueNgn: 0, count: 0 },
    job_seeker_visibility: { revenueNgn: 0, count: 0 },
    business_advertising: { revenueNgn: 0, count: 0 },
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
      paid: 'Confirmed & Received',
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

    const grossOriginal = tx.amount_ngn;
    const refundedAmt =
      tx.status === 'partially_refunded'
        ? Math.min(grossOriginal, Math.max(0, tx.refunded_amount_ngn ?? 0))
        : 0;
    const retainedRatio =
      grossOriginal > 0 ? Math.max(0, (grossOriginal - refundedAmt) / grossOriginal) : 1;

    if (tx.status === 'partially_refunded') {
      refundedCount += 1;
      refundsNgn += refundedAmt;
    } else {
      paidCount += 1;
    }

    const earnedPlatformRev = Math.round(tx.platform_fee_ngn * retainedRatio);
    const gatewayCost = tx.gateway_charge_ngn ?? 0;

    totalPlatformRevenueNgn += earnedPlatformRev;
    gatewayChargesNgn += gatewayCost;

    if (tx.payment_channel === 'online_gateway') onlineRevenueNgn += earnedPlatformRev;
    else manualRevenueNgn += earnedPlatformRev;

    if (tx.revenue_stream === 'artisan_subscription') {
      artisanSubscriptionRevenueNgn += earnedPlatformRev;
    } else if (tx.revenue_stream === 'artisan_promotion') {
      artisanPromotionRevenueNgn += earnedPlatformRev;
    } else if (tx.revenue_stream === 'employer_vacancy') {
      employerVacancyRevenueNgn += earnedPlatformRev;
    } else if (tx.revenue_stream === 'featured_job') {
      featuredJobRevenueNgn += earnedPlatformRev;
    } else if (tx.revenue_stream === 'job_seeker_visibility') {
      jobSeekerVisibilityRevenueNgn += earnedPlatformRev;
    } else if (tx.revenue_stream === 'business_advertising') {
      businessAdvertisingRevenueNgn += earnedPlatformRev;
    }

    if (streamTotals[tx.revenue_stream]) {
      streamTotals[tx.revenue_stream].revenueNgn += earnedPlatformRev;
      streamTotals[tx.revenue_stream].count += 1;
    }

    const catKey = tx.category_label || REVENUE_STREAM_LABELS[tx.revenue_stream];
    const catRow = categoryBuckets.get(catKey) ?? {
      category: catKey,
      platformRevenueNgn: 0,
      transactionCount: 0,
    };
    catRow.platformRevenueNgn += earnedPlatformRev;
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
      onlineRevenueNgn: 0,
      manualRevenueNgn: 0,
    };
    point.platformRevenueNgn += earnedPlatformRev;
    if (tx.payment_channel === 'online_gateway') point.onlineRevenueNgn += earnedPlatformRev;
    else point.manualRevenueNgn += earnedPlatformRev;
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
    totalPlatformRevenueNgn,
    netPlatformRevenueNgn,
    artisanSubscriptionRevenueNgn,
    artisanPromotionRevenueNgn,
    employerVacancyRevenueNgn,
    featuredJobRevenueNgn,
    jobSeekerVisibilityRevenueNgn,
    businessAdvertisingRevenueNgn,
    onlineRevenueNgn,
    manualRevenueNgn,
    pendingPaymentsNgn,
    pendingPaymentsCount,
    gatewayChargesNgn,
    refundsNgn,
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
    message: res.message || 'Platform monetization & package settings updated.',
  };
}

export async function createCheckoutIntent(
  token: string,
  input: {
    purpose: PaymentPurpose;
    reference_id?: string | null;
    title: string;
    category_label: string;
    package_id?: string | null;
    duration_days?: number | null;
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
    message:
      res.message ||
      'Billing invoice created. Complete payment via approved gateway webhook or manual transfer confirmation.',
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
  rules: MonetizationConfig['rules'];
  trial_eligible: boolean;
  payments: PaymentTransaction[];
  analytics: {
    listing_views: number;
    customer_enquiries: number;
    active_services_count: number;
  };
}> {
  const res = await api.get<{
    current: ProviderSubscriptionRecord | null;
    history: ProviderSubscriptionRecord[];
    plans: MonetizationConfig['subscription_plans'];
    rules: MonetizationConfig['rules'];
    trial_eligible: boolean;
    payments: PaymentTransaction[];
    analytics: {
      listing_views: number;
      customer_enquiries: number;
      active_services_count: number;
    };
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
    message: res.message || 'Subscription auto-renewal cancelled.',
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
    message: res.message || 'Vacancy submitted for payment confirmation & admin review.',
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
  subscription_stats: {
    total: number;
    active: number;
    trial: number;
    expiring_soon: number;
    expired: number;
  };
}> {
  const res = await api.get<{
    transactions: PaymentTransaction[];
    summary: RevenueSummaryMetrics;
    config: MonetizationConfig;
    subscription_stats: {
      total: number;
      active: number;
      trial: number;
      expiring_soon: number;
      expired: number;
    };
  }>('/api/v1/admin/revenue', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function fetchAdminSubscriptions(token: string): Promise<{
  subscriptions: ProviderSubscriptionRecord[];
  rules: MonetizationConfig['rules'];
}> {
  const res = await api.get<{
    subscriptions: ProviderSubscriptionRecord[];
    rules: MonetizationConfig['rules'];
  }>('/api/v1/admin/subscriptions', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function moderateAdminSubscription(
  token: string,
  subId: string,
  payload: {
    action: 'activate' | 'extend_30' | 'expire' | 'set_plan';
    plan_id?: ProviderSubscriptionTierId;
  }
): Promise<{ subscription: ProviderSubscriptionRecord; message: string }> {
  const res = await api.patch<ProviderSubscriptionRecord>(
    `/api/v1/admin/subscriptions/${encodeURIComponent(subId)}`,
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    subscription: res.data,
    message: res.message || 'Subscription updated.',
  };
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

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  );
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
