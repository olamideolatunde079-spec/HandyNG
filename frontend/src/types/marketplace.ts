import type { CapabilityId } from './capabilities';
import type { MarketplaceStatus } from '@/components/ui/Badge';

export type AdminTier = 'super_admin' | 'assigned_admin';

export type AdminPermission =
  | 'can_verify_artisans'
  | 'can_moderate_reviews_reports'
  | 'can_manage_jobs_ads'
  | 'can_confirm_manual_payments'
  | 'can_view_users';

export const ALL_ADMIN_PERMISSIONS: AdminPermission[] = [
  'can_verify_artisans',
  'can_moderate_reviews_reports',
  'can_manage_jobs_ads',
  'can_confirm_manual_payments',
  'can_view_users',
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
    description: 'Approve, schedule, pause, or unpublish job vacancies and business advertisements.',
  },
  can_confirm_manual_payments: {
    label: 'Confirm Manual Payments & Refunds',
    description: 'Verify offline bank transfers, monitor payouts, and record payment confirmations.',
  },
  can_view_users: {
    label: 'View & Moderate User Accounts',
    description: 'Inspect user profiles, active capabilities, and manage account suspensions.',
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
  | 'rejected'
  | 'expired'
  | 'cancelled'
  | 'awaiting_payment'
  | 'ready_for_payment';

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
  payment_handoff_status: 'pending_confirmation' | 'ready_for_payment';
}

export interface RequestAttachment {
  id: string;
  name: string;
  url: string;
  kind: 'client_issue' | 'completion_evidence';
  uploaded_at: string;
}

export type PaymentMethod = 'card' | 'bank_transfer' | 'ussd';

export type PaymentStatus =
  | 'unpaid'
  | 'awaiting_payment'
  | 'processing'
  | 'payment_verification_pending'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

export interface PaymentTransaction {
  id: string;
  reference: string;
  receipt_number: string;
  request_id: string | null;
  request_title: string;
  customer_id: string;
  customer_name: string;
  artisan_id: string | null;
  artisan_name: string | null;
  category_label: string;
  amount_ngn: number;
  platform_fee_ngn: number;
  net_artisan_ngn: number;
  method: PaymentMethod;
  gateway_label: string;
  status: PaymentStatus;
  created_at: string;
  paid_at: string | null;
  verified_at: string | null;
  notes: string | null;
  is_demonstration: boolean;
}

export interface PayoutBankAccount {
  bank_name: string;
  account_number: string;
  account_name: string;
  verification_status: 'not_set' | 'pending' | 'verified' | 'rejected';
  updated_at: string | null;
}

export interface ArtisanPayoutRecord {
  id: string;
  reference: string;
  period_label: string;
  amount_ngn: number;
  request_count: number;
  bank_summary: string;
  status: 'pending' | 'processing' | 'paid' | 'failed';
  paid_at: string | null;
  created_at: string;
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
  payment_reference: string | null;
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
  category: 'request' | 'quotation' | 'payment' | 'verification' | 'dispute' | 'system';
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
