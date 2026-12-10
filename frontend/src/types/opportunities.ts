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
  payment_status: PaymentConfirmationStatus;
  status: AdminReviewStatus;
  admin_notes: string | null;
  is_demonstration: boolean;
}

export interface BusinessProfile {
  id: string;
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
  status: 'active' | 'pending_review' | 'suspended';
  active_ads_count: number;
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
