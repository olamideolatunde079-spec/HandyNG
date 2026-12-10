export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Apprenticeship';

export type VacancyStatus = 'published' | 'paused' | 'closed';

export interface JobVacancy {
  id: string;
  title: string;
  employer_name: string;
  business_name: string | null;
  category: string;
  location: string;
  employment_type: EmploymentType;
  salary_range: string;
  description: string;
  requirements: string[];
  contact_phone: string;
  contact_email: string | null;
  contact_instructions: string;
  published_at: string;
  expires_at?: string | null;
  is_featured?: boolean;
  package_name?: string | null;
  status: VacancyStatus;
  is_demonstration: boolean;
}

export type AdminReviewStatus = 'pending' | 'pending_review' | 'approved' | 'rejected';

export type PaymentConfirmationStatus =
  | 'pending_review'
  | 'awaiting_payment'
  | 'payment_verification_pending'
  | 'confirmed'
  | 'waived';

export interface JobPublicationRequest {
  id: string;
  requester_name: string;
  requester_email: string;
  employer_name: string;
  title: string;
  category: string;
  location: string;
  employment_type: EmploymentType;
  salary_range: string;
  description: string;
  requirements: string[];
  contact_phone: string;
  contact_email: string | null;
  contact_instructions: string;
  submitted_at: string;
  expires_at?: string | null;
  package_id?: 'basic' | 'standard' | 'featured' | 'premium';
  package_name?: string;
  fee_ngn?: number;
  is_featured?: boolean;
  invoice_number?: string | null;
  payment_reference?: string | null;
  payment_status: PaymentConfirmationStatus;
  status: AdminReviewStatus;
  admin_notes: string | null;
  is_demonstration: boolean;
}

export type BusinessPlanId = 'starter' | 'growth' | 'spotlight';

export type VisibilityTier = 'standard' | 'featured' | 'spotlight';

export interface BusinessSubscriptionPlan {
  id: BusinessPlanId;
  name: string;
  tagline: string;
  price_ngn: number;
  duration_days: number;
  duration_label: string;
  post_limit: number;
  visibility_tier: VisibilityTier;
  visibility_rank: number;
  visibility_label: string;
  highlights: string[];
}

export const BUSINESS_SUBSCRIPTION_PLANS: BusinessSubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'Starter Storefront',
    tagline: 'Entry visibility for local workshops and shops',
    price_ngn: 10000,
    duration_days: 14,
    duration_label: '14 days',
    post_limit: 2,
    visibility_tier: 'standard',
    visibility_rank: 1,
    visibility_label: 'Standard Directory Visibility',
    highlights: [
      'Up to 2 sponsored ad posts per 14-day period',
      'Standard placement in relevant service categories',
      'Verified business badge after admin approval',
    ],
  },
  {
    id: 'growth',
    name: 'Featured Business',
    tagline: 'Higher category placement and extended monthly window',
    price_ngn: 25000,
    duration_days: 30,
    duration_label: '30 days',
    post_limit: 5,
    visibility_tier: 'featured',
    visibility_rank: 2,
    visibility_label: 'Featured Priority Placement',
    highlights: [
      'Up to 5 sponsored ad posts per 30-day period',
      'Featured priority ranking above Starter listings',
      'Category banner & store spotlight badge',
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
    highlights: [
      'Up to 12 sponsored ad posts per 30-day period',
      'Top Spotlight placement ahead of all lower tiers',
      'Priority review & multi-location reach across Taraba & Nigeria',
    ],
  },
];

export interface BusinessProfile {
  id: string;
  user_id?: string | null;
  name: string;
  category: string;
  owner_name: string;
  location: string;
  city: string;
  state: string;
  description: string;
  contact_phone: string;
  contact_email: string | null;
  logo_url?: string | null;
  status: 'active' | 'pending_review' | 'suspended' | 'rejected';
  active_ads_count: number;
  plan_id?: BusinessPlanId | null;
  plan_name?: string | null;
  plan_price_ngn?: number;
  visibility_tier?: VisibilityTier;
  visibility_rank?: number;
  post_limit?: number;
  posts_used_in_period?: number;
  period_duration_days?: number;
  period_starts_at?: string | null;
  period_ends_at?: string | null;
  payment_status?: PaymentConfirmationStatus;
  payment_reference?: string | null;
  payment_method?: string | null;
  admin_notes?: string | null;
  created_at: string;
  is_demonstration: boolean;
}

export type AdPlacementType = 'shop_spotlight' | 'equipment_tools' | 'sponsored_service';

export type AdvertisementStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'pending'
  | 'awaiting_payment'
  | 'payment_verification_pending'
  | 'approved'
  | 'scheduled'
  | 'published'
  | 'rejected'
  | 'expired';

export interface AdvertisementRequest {
  id: string;
  business_id: string;
  business_name: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string | null;
  ad_type: AdPlacementType;
  title: string;
  headline: string;
  description: string;
  banner_url?: string | null;
  target_location: string;
  duration_label: string;
  fee_ngn: number;
  plan_id?: BusinessPlanId | null;
  visibility_tier?: VisibilityTier;
  visibility_rank?: number;
  submitted_at: string;
  scheduled_start?: string | null;
  expires_at?: string | null;
  payment_status: PaymentConfirmationStatus;
  status: AdvertisementStatus;
  admin_notes: string | null;
  is_demonstration: boolean;
}

export type ReportTargetType =
  | 'artisan'
  | 'service'
  | 'request'
  | 'review'
  | 'job'
  | 'advertisement';

export type ReportStatus = 'open' | 'investigating' | 'resolved' | 'dismissed';

export interface PlatformReport {
  id: string;
  reporter_name: string;
  reporter_email: string;
  target_type: ReportTargetType;
  target_id: string;
  target_label: string;
  reason: string;
  details: string;
  created_at: string;
  status: ReportStatus;
  admin_notes: string | null;
  is_demonstration: boolean;
}
