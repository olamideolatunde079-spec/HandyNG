import type { CapabilityId } from './capabilities';
import type { MarketplaceStatus } from '@/components/ui/Badge';

export type AdminTier = 'super_admin' | 'assigned_admin';

export type AdminPermission =
  | 'can_verify_artisans'
  | 'can_moderate_reviews_reports'
  | 'can_manage_jobs_ads'
  | 'can_confirm_manual_payments'
  | 'can_view_users'
  | 'can_view_revenue_centre'
  | 'can_manage_monetization_settings';

export const ALL_ADMIN_PERMISSIONS: AdminPermission[] = [
  'can_verify_artisans',
  'can_moderate_reviews_reports',
  'can_manage_jobs_ads',
  'can_confirm_manual_payments',
  'can_view_users',
  'can_view_revenue_centre',
  'can_manage_monetization_settings',
];

export const ADMIN_PERMISSION_META: Record<
  AdminPermission,
  { label: string; description: string }
> = {
  can_verify_artisans: {
    label: 'Verify Artisans',
    description: 'Review government ID submissions and approve or reject verification badges.',
  },
  can_moderate_reviews_reports: {
    label: 'Moderate Reviews, Reports & Disputes',
    description: 'Investigate flagged content, moderate reviews, and resolve customer disputes.',
  },
  can_manage_jobs_ads: {
    label: 'Manage Jobs & Sponsored Ads',
    description:
      'Review, approve, schedule, pause, or reject employer vacancies and business advertisements.',
  },
  can_confirm_manual_payments: {
    label: 'Confirm Manual Payments & Billing',
    description:
      'Verify offline bank transfers for subscriptions, vacancies, promotions, and ads, and record refunds.',
  },
  can_view_users: {
    label: 'View & Moderate User Accounts',
    description: 'Inspect user profiles, active capabilities, and manage account suspensions.',
  },
  can_view_revenue_centre: {
    label: 'View Revenue Centre & Financial Reports',
    description:
      'Inspect platform revenue analytics across all 6 streams, payment verification states, and export CSVs.',
  },
  can_manage_monetization_settings: {
    label: 'Manage Monetization & Package Settings',
    description:
      'Configure artisan subscription plans, trial rules, promotions, job packages, job-seeker boosts, business ads, and promo codes.',
  },
};

export interface AdminTeamMember {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  admin_tier: AdminTier;
  permissions: AdminPermission[];
  status: 'active' | 'suspended';
  assigned_by: string | null;
  created_at: string;
  last_active_at: string | null;
  is_demonstration: boolean;
}

export type AuditLogCategory =
  | 'verification'
  | 'moderation'
  | 'disputes'
  | 'payments'
  | 'jobs_ads'
  | 'monetization'
  | 'subscriptions'
  | 'admin_team'
  | 'settings';

export interface AuditLogEntry {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_email: string;
  actor_tier: AdminTier;
  category: AuditLogCategory;
  action: string;
  target_type: string;
  target_id: string;
  target_label: string;
  details: string;
  created_at: string;
  is_demonstration: boolean;
}

export type CapabilityStatus = 'active' | 'pending_setup' | 'not_enabled' | 'suspended';

export type NegotiationStatus =
  | 'awaiting_artisan_response'
  | 'quotation_received'
  | 'counteroffer_sent'
  | 'counteroffer_received'
  | 'awaiting_customer_response'
  | 'accepted'
  | 'agreed'
  | 'direct_settlement'
  | 'rejected'
  | 'expired'
  | 'cancelled';

export type QuotationOfferStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'rejected'
  | 'revised'
  | 'superseded'
  | 'expired';

export interface RequestQuotation {
  id: string;
  request_id: string;
  artisan_id: string;
  offer_type?: 'quotation' | 'counteroffer';
  author_role?: 'customer' | 'provider';
  author_name?: string;
  labour_cost_ngn?: number;
  material_cost_ngn?: number;
  transport_cost_ngn?: number;
  other_charges_ngn?: number;
  amount_ngn: number;
  materials_included: boolean;
  estimated_duration: string;
  breakdown: string;
  notes: string | null;
  terms_notes?: string | null;
  response_note?: string | null;
  responded_at?: string | null;
  agreed_by_customer?: boolean;
  agreed_by_artisan?: boolean;
  status: QuotationOfferStatus;
  created_at: string;
  updated_at: string;
}

export interface RequestFinalAgreement {
  request_id: string;
  quotation_id: string;
  agreed_amount_ngn: number;
  labour_cost_ngn: number;
  material_cost_ngn: number;
  transport_cost_ngn: number;
  other_charges_ngn: number;
  work_description: string;
  estimated_duration: string;
  terms_notes: string | null;
  agreed_by_customer: boolean;
  agreed_by_artisan: boolean;
  locked: boolean;
  agreed_at: string | null;
  settlement_status: 'pending_confirmation' | 'direct_settlement';
}

export interface RequestAttachment {
  id: string;
  name: string;
  url: string;
  kind: 'client_issue' | 'completion_evidence';
  uploaded_at: string;
}

export type PaymentMethod = 'card' | 'bank_transfer' | 'ussd';

/**
 * Platform-billed revenue purposes only.
 * HandyNG does NOT process customer-to-artisan service job payments or commissions.
 */
export type PaymentPurpose =
  | 'provider_subscription'
  | 'featured_promotion'
  | 'job_publication'
  | 'featured_job'
  | 'job_seeker_visibility'
  | 'business_advertising';

export type RevenueStreamId =
  | 'artisan_subscription'
  | 'artisan_promotion'
  | 'employer_vacancy'
  | 'featured_job'
  | 'job_seeker_visibility'
  | 'business_advertising';

export type PaymentStatus =
  | 'unpaid'
  | 'pending'
  | 'awaiting_payment'
  | 'processing'
  | 'payment_verification_pending'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  | 'partially_refunded';

export interface PaymentTransaction {
  id: string;
  reference: string;
  invoice_number?: string;
  receipt_number: string;
  purpose: PaymentPurpose;
  revenue_stream: RevenueStreamId;
  request_id: string | null;
  request_title: string;
  customer_id: string;
  customer_name: string;
  artisan_id: string | null;
  artisan_name: string | null;
  category_label: string;
  package_id?: string | null;
  duration_days?: number | null;
  amount_ngn: number;
  platform_fee_ngn: number;
  gateway_charge_ngn?: number;
  refunded_amount_ngn?: number;
  discount_code?: string | null;
  discount_amount_ngn?: number;
  method: PaymentMethod;
  payment_channel: 'online_gateway' | 'manual_transfer';
  gateway_label: string;
  status: PaymentStatus;
  created_at: string;
  paid_at: string | null;
  verified_at: string | null;
  notes: string | null;
  is_demonstration: boolean;
}

export interface DisputeRecord {
  id: string;
  request_id: string;
  request_title: string;
  customer_id: string;
  customer_name: string;
  artisan_id: string;
  artisan_name: string;
  reason: string;
  description: string;
  evidence_urls: string[];
  agreed_reference?: string | null;
  amount_ngn: number | null;
  status: 'open' | 'investigating' | 'resolved' | 'dismissed';
  resolution_outcome: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  is_demonstration: boolean;
}

export interface NotificationItem {
  id: string;
  scope: 'account' | 'provider' | 'admin';
  title: string;
  description: string;
  category:
    | 'request'
    | 'quotation'
    | 'payment'
    | 'subscription'
    | 'verification'
    | 'dispute'
    | 'employment'
    | 'system';
  href?: string;
  read: boolean;
  created_at: string;
  is_demonstration?: boolean;
}

export interface WorkingHoursDay {
  day: string;
  enabled: boolean;
  open: string;
  close: string;
}

export interface ProviderProfileExtended {
  availability_status: 'available' | 'busy' | 'unavailable';
  skills: string[];
  categories: string[];
  working_hours: WorkingHoursDay[];
  portfolio_order: string[];
}

export interface OnboardingSubmissionPayload {
  personal: {
    first_name: string;
    last_name: string;
    phone: string;
    state: string;
    lga: string;
    city: string;
    address: string;
    avatar_selected: boolean;
  };
  capabilities: CapabilityId[];
  setup: {
    offer_services?: {
      business_name: string;
      primary_category: string;
      years_experience: string;
      bio: string;
    };
    find_employment?: {
      trade_focus: string;
      experience_level: string;
      preferred_type: string;
    };
    hire_workers?: {
      employer_name: string;
      hiring_need: string;
      location: string;
    };
    business?: {
      business_name: string;
      category: string;
      location: string;
      contact_phone: string;
    };
  };
}

export type ExtendedBadgeStatus = MarketplaceStatus;

// ── Monetization & Platform Packaging Types ───────────────────

export interface GatewayConfig {
  online_gateway_enabled: boolean;
  gateway_provider_label: string;
  manual_transfer_enabled: boolean;
  manual_bank_name: string;
  manual_account_number: string;
  manual_account_name: string;
  gateway_fee_percent: number;
  gateway_fixed_fee_ngn: number;
  refund_policy: 'proportional' | 'full_or_credit';
  updated_at: string;
}

export interface PlatformMonetizationRules {
  trial_enabled: boolean;
  trial_duration_days: number;
  trial_eligible_new_providers_only: boolean;
  pre_expiry_warning_days: number;
  hide_expired_artisan_listings: boolean;
  preserve_expired_artisan_data: boolean;
  require_verified_for_featured: boolean;
  max_free_job_posts_per_employer: number;
  require_admin_review_before_job_publish: boolean;
  require_admin_review_before_ad_publish: boolean;
  updated_at: string;
}

export interface JobPackageConfig {
  id: 'basic' | 'standard' | 'featured' | 'premium';
  name: string;
  tagline: string;
  price_ngn: number;
  duration_days: number;
  is_featured: boolean;
  visibility_label: string;
  free_allowance_eligible: boolean;
  active: boolean;
  highlights: string[];
}

export interface AdPackageConfig {
  id: 'starter' | 'growth' | 'spotlight';
  name: string;
  tagline: string;
  price_ngn: number;
  duration_days: number;
  duration_label: string;
  post_limit: number;
  visibility_tier: 'standard' | 'featured' | 'spotlight';
  visibility_rank: number;
  visibility_label: string;
  active: boolean;
  highlights: string[];
}

export type ProviderSubscriptionTierId = 'trial' | 'basic' | 'featured';

export type ArtisanSubscriptionStatus =
  | 'trial_active'
  | 'active'
  | 'expiring_soon'
  | 'awaiting_payment'
  | 'payment_verification_pending'
  | 'cancelled'
  | 'expired'
  | 'not_subscribed';

export type ArtisanVisibilityStatus = 'standard' | 'featured' | 'hidden_expired';

export type BillingCycle = 'monthly' | 'annual';

export interface SubscriptionPlanConfig {
  id: ProviderSubscriptionTierId;
  audience: 'artisan';
  name: string;
  tagline: string;
  monthly_price_ngn: number;
  annual_price_ngn: number;
  duration_days: number;
  is_trial: boolean;
  visibility_level: 'standard' | 'featured';
  promotional_label: string | null;
  max_active_services: number | null;
  active: boolean;
  benefits: string[];
}

export type FeaturedPromoType =
  | 'featured_service'
  | 'featured_artisan'
  | 'category_spotlight';

export interface FeaturedPromoPackageConfig {
  id: string;
  name: string;
  promo_type: FeaturedPromoType;
  price_ngn: number;
  duration_days: number;
  placement_label: string;
  requires_verified_artisan: boolean;
  active: boolean;
  description: string;
}

export interface JobSeekerPackageConfig {
  id: 'js_standard_free' | 'js_featured_14' | 'js_featured_30';
  name: string;
  tagline: string;
  price_ngn: number;
  duration_days: number;
  visibility_level: 'standard' | 'featured';
  badge_label: string | null;
  active: boolean;
  benefits: string[];
}

export interface PromoDiscountConfig {
  id: string;
  code: string;
  label: string;
  discount_type: 'percent' | 'fixed';
  value: number;
  valid_from: string;
  valid_to: string;
  max_uses: number;
  used_count: number;
  applies_to: PaymentPurpose[];
  active: boolean;
}

export interface MonetizationConfig {
  gateway: GatewayConfig;
  rules: PlatformMonetizationRules;
  subscription_plans: SubscriptionPlanConfig[];
  featured_promotions: FeaturedPromoPackageConfig[];
  job_packages: JobPackageConfig[];
  job_seeker_packages: JobSeekerPackageConfig[];
  ad_packages: AdPackageConfig[];
  discounts: PromoDiscountConfig[];
  updated_at: string;
}

export interface ProviderSubscriptionRecord {
  id: string;
  user_id: string;
  artisan_id?: string | null;
  subscriber_name: string;
  subscriber_type: 'artisan' | 'business';
  plan_id: ProviderSubscriptionTierId;
  plan_name: string;
  billing_cycle: BillingCycle;
  price_ngn: number;
  status: ArtisanSubscriptionStatus;
  visibility_status: ArtisanVisibilityStatus;
  is_trial: boolean;
  started_at: string;
  expires_at: string;
  renewal_date: string | null;
  cancelled_at: string | null;
  auto_renew: boolean;
  payment_reference: string | null;
  is_demonstration: boolean;
}

export interface FeaturedPromotionRecord {
  id: string;
  user_id: string;
  artisan_id: string;
  artisan_name: string;
  artisan_verified: boolean;
  package_id: string;
  package_name: string;
  promo_type: FeaturedPromoType;
  target_service_id: string | null;
  target_service_name: string | null;
  target_category: string | null;
  target_location: string;
  badge_label: 'Sponsored' | 'Promoted';
  fee_ngn: number;
  duration_days: number;
  status:
    | 'awaiting_payment'
    | 'payment_verification_pending'
    | 'pending_review'
    | 'active'
    | 'expired'
    | 'rejected';
  payment_status: 'awaiting_payment' | 'payment_verification_pending' | 'confirmed';
  payment_reference: string | null;
  starts_at: string | null;
  expires_at: string | null;
  created_at: string;
  is_demonstration: boolean;
}

export interface RevenueDatePoint {
  label: string;
  dateKey: string;
  platformRevenueNgn: number;
  onlineRevenueNgn: number;
  manualRevenueNgn: number;
}

export interface RevenueCategoryBreakdown {
  category: string;
  platformRevenueNgn: number;
  transactionCount: number;
}

export interface RevenueSummaryMetrics {
  totalPlatformRevenueNgn: number;
  netPlatformRevenueNgn: number;
  artisanSubscriptionRevenueNgn: number;
  artisanPromotionRevenueNgn: number;
  employerVacancyRevenueNgn: number;
  featuredJobRevenueNgn: number;
  jobSeekerVisibilityRevenueNgn: number;
  businessAdvertisingRevenueNgn: number;
  onlineRevenueNgn: number;
  manualRevenueNgn: number;
  pendingPaymentsNgn: number;
  pendingPaymentsCount: number;
  gatewayChargesNgn: number;
  refundsNgn: number;
  paidCount: number;
  failedOrCancelledCount: number;
  refundedCount: number;
  byStream: Array<{
    stream: RevenueStreamId;
    label: string;
    revenueNgn: number;
    sharePercent: number;
    count: number;
  }>;
  byStatus: Array<{
    status: string;
    label: string;
    amountNgn: number;
    count: number;
  }>;
  byCategory: RevenueCategoryBreakdown[];
  timeSeries: RevenueDatePoint[];
}
