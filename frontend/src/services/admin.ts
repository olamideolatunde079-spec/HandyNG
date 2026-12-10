import { api } from '@/lib/api';
import { getMockDb } from '@/lib/mockStore';
import { fetchArtisans, ArtisanListItem } from '@/services/artisans';
import { fetchVerificationRequests, VerificationRequest } from '@/services/verification';
import {
  DEMO_REPORTS,
  fetchFeaturedServices,
} from '@/services/opportunities';
import { deriveCapabilitiesFromProfile, CapabilityId } from '@/types/capabilities';
import type { MarketplaceStatus } from '@/components/ui/Badge';
import type { UserRole, VerificationStatus } from '@/types/database';
import type { ServiceWithArtisan } from '@/components/discovery/CategoryDetailClient';
import type {
  AdvertisementRequest,
  BusinessProfile,
  JobPublicationRequest,
} from '@/types/opportunities';
import { DEMO_DISPUTES } from '@/services/quotations';
import type {
  AdminTeamMember,
  AuditLogEntry,
  DisputeRecord,
  NegotiationStatus,
  PaymentTransaction,
  RequestFinalAgreement,
  RequestQuotation,
} from '@/types/marketplace';
import type { PopulatedServiceRequest } from '@/services/requests';
import type { RequestMessage } from '@/lib/mockStore';
import { ALL_ADMIN_PERMISSIONS } from '@/types/marketplace';

export interface AdminUserRecord {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: UserRole;
  capabilities: CapabilityId[];
  city: string | null;
  state: string | null;
  phone: string | null;
  status: 'active' | 'suspended';
  created_at: string;
  is_demonstration: boolean;
}

export interface AdminServiceRequestRecord {
  id: string;
  reference_number: string;
  title: string;
  customer_name: string;
  artisan_name: string;
  artisan_id: string;
  location: string;
  status: MarketplaceStatus;
  negotiation_status?: NegotiationStatus;
  estimated_price: number | null;
  final_agreed_amount: number | null;
  dispute_status?: 'none' | 'open' | 'investigating' | 'resolved' | 'dismissed';
  preferred_date: string | null;
  last_activity_at?: string;
  description: string;
  created_at: string;
  is_demonstration: boolean;
}

export interface AdminNegotiationDetailPayload {
  request: PopulatedServiceRequest;
  offers: RequestQuotation[];
  messages: RequestMessage[];
  final_agreement: RequestFinalAgreement | null;
}

export interface AdminReviewRecord {
  id: string;
  artisan_id: string;
  artisan_name: string;
  customer_name: string;
  rating: number;
  comment: string | null;
  status: 'published' | 'flagged' | 'hidden';
  created_at: string;
  is_demonstration: boolean;
}

export interface AdminOverviewData {
  pendingVerifications: VerificationRequest[];
  verifiedCount: number;
  rejectedCount: number;
  artisansTotal: number;
  servicesTotal: number;
  usersTotal: number;
  serviceRequestsTotal: number;
  pendingJobRequests: number;
  pendingAdRequests: number;
  publishedAdsCount: number;
  openReportsCount: number;
  openDisputesCount: number;
  pendingManualPaymentsCount: number;
}

export interface AdminActionResult {
  ok: false;
  persisted: false;
  unavailable: true;
  message: string;
}

export async function fetchAdminOverview(token: string): Promise<AdminOverviewData> {
  const [pending, verified, rejected, artisansRes, services] = await Promise.all([
    fetchVerificationRequests(token, 'pending').catch(() => [] as VerificationRequest[]),
    fetchVerificationRequests(token, 'verified').catch(() => [] as VerificationRequest[]),
    fetchVerificationRequests(token, 'rejected').catch(() => [] as VerificationRequest[]),
    fetchArtisans({ limit: 50 }).catch(() => ({
      items: [] as ArtisanListItem[],
      total: 0,
      page: 1,
      limit: 50,
      hasMore: false,
    })),
    fetchFeaturedServices(100),
  ]);

  const users = getAdminUsersList();
  const db = getMockDb();

  return {
    pendingVerifications: pending,
    verifiedCount: verified.length,
    rejectedCount: rejected.length,
    artisansTotal: artisansRes.total || artisansRes.items.length,
    servicesTotal: services.length,
    usersTotal: users.length,
    serviceRequestsTotal: getAdminServiceRequests().length,
    pendingJobRequests: db.jobPublicationRequests.filter(
      (j) => j.status === 'pending' || j.status === 'pending_review' || j.status === 'paid_pending_review'
    ).length,
    pendingAdRequests: db.advertisements.filter(
      (a) =>
        a.status === 'pending' ||
        a.status === 'submitted' ||
        a.status === 'awaiting_payment' ||
        a.status === 'payment_verification_pending' ||
        a.status === 'paid_pending_review'
    ).length,
    publishedAdsCount: db.advertisements.filter((a) => a.status === 'published').length,
    openReportsCount: DEMO_REPORTS.filter(
      (r) => r.status === 'open' || r.status === 'investigating'
    ).length,
    openDisputesCount: DEMO_DISPUTES.filter(
      (d) => d.status === 'open' || d.status === 'investigating'
    ).length,
    pendingManualPaymentsCount: db.transactions.filter(
      (t) => t.status === 'payment_verification_pending' || t.status === 'awaiting_payment'
    ).length,
  };
}

export function getAdminUsersList(): AdminUserRecord[] {
  const db = getMockDb();
  return db.profiles.map((prof) => {
    const account = db.users.find((u) => u.id === prof.user_id);
    return {
      id: prof.user_id,
      first_name: prof.first_name,
      last_name: prof.last_name,
      email: account?.email ?? 'account@handyng.demo',
      role: prof.role,
      capabilities: deriveCapabilitiesFromProfile(prof),
      city: prof.city,
      state: prof.state,
      phone: prof.phone,
      status: 'active',
      created_at: prof.created_at,
      is_demonstration: true,
    };
  });
}

export function getAdminUserById(userId: string): AdminUserRecord | null {
  return getAdminUsersList().find((u) => u.id === userId) ?? null;
}

export async function fetchAdminServices(limit = 50): Promise<ServiceWithArtisan[]> {
  try {
    const res = await api.get<ServiceWithArtisan[]>('/api/v1/services');
    return Array.isArray(res.data) ? res.data.slice(0, limit) : [];
  } catch {
    return [];
  }
}

export async function fetchAdminArtisans(filter?: {
  verification?: VerificationStatus | '';
  search?: string;
}): Promise<ArtisanListItem[]> {
  const res = await fetchArtisans({
    limit: 50,
    verified: filter?.verification === 'verified' ? true : undefined,
    search: filter?.search || undefined,
  });
  if (filter?.verification && filter.verification !== 'verified') {
    return res.items.filter((a) => a.verification_status === filter.verification);
  }
  return res.items;
}

export function getAdminServiceRequests(): AdminServiceRequestRecord[] {
  const db = getMockDb();
  const baseRequests: AdminServiceRequestRecord[] = db.requests.map((req) => {
    const cust = db.profiles.find((p) => p.user_id === req.customer_id);
    const art = db.artisanProfiles.find((a) => a.id === req.artisan_id);
    const meta = db.requestMeta[req.id];
    const dispute = DEMO_DISPUTES.find((d) => d.request_id === req.id);
    return {
      id: req.id,
      reference_number:
        meta?.reference_number ?? `REQ-HNG-2026-${req.id.replace(/[^a-zA-Z0-9]/g, '').slice(-3).toUpperCase()}`,
      title: req.title,
      customer_name: cust ? `${cust.first_name} ${cust.last_name}`.trim() : 'Customer',
      artisan_name: art?.business_name ?? 'Artisan',
      artisan_id: req.artisan_id,
      location: req.location,
      status: req.status,
      negotiation_status: meta?.negotiation_status ?? 'awaiting_artisan_response',
      estimated_price: req.estimated_price,
      final_agreed_amount: meta?.final_agreement?.locked
        ? meta.final_agreement.agreed_amount_ngn
        : null,
      dispute_status: dispute ? dispute.status : 'none',
      preferred_date: req.preferred_date,
      last_activity_at: meta?.last_activity_at ?? req.updated_at ?? req.created_at,
      description: req.description,
      created_at: req.created_at,
      is_demonstration: true,
    };
  });

  // Include a realistic disputed demonstration sample for admin oversight
  return [
    ...baseRequests,
    {
      id: 'req-demo-dispute',
      reference_number: 'REQ-HNG-2026-088',
      title: 'Solar inverter battery wiring check',
      customer_name: 'Tunde Bakare',
      artisan_name: 'BelloPower Electrical & Solar',
      artisan_id: 'art-2',
      location: 'GRA, Jalingo, Taraba State',
      status: 'disputed',
      negotiation_status: 'direct_settlement',
      estimated_price: 25000,
      final_agreed_amount: 25000,
      dispute_status: 'open',
      preferred_date: '2026-02-12',
      last_activity_at: '2026-02-20T09:45:00.000Z',
      description:
        'Changeover switch tripping under load; awaiting admin follow-up on agreed scope.',
      created_at: '2026-02-11T10:00:00.000Z',
      is_demonstration: true,
    },
  ];
}

export async function fetchAdminServiceRequests(
  token: string
): Promise<AdminServiceRequestRecord[]> {
  try {
    const res = await api.get<PopulatedServiceRequest[]>('/api/v1/admin/requests', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!Array.isArray(res.data)) return getAdminServiceRequests();

    const mapped: AdminServiceRequestRecord[] = res.data.map((req) => {
      const custName = req.customer
        ? `${req.customer.first_name} ${req.customer.last_name}`.trim()
        : 'Customer';
      const artName = req.artisan?.business_name
        ? req.artisan.business_name
        : req.artisan?.user
          ? `${req.artisan.user.first_name} ${req.artisan.user.last_name}`.trim()
          : 'Artisan';
      const dispute = DEMO_DISPUTES.find((d) => d.request_id === req.id);
      return {
        id: req.id,
        reference_number:
          req.reference_number ?? `REQ-HNG-2026-${req.id.replace(/[^a-zA-Z0-9]/g, '').slice(-3).toUpperCase()}`,
        title: req.title,
        customer_name: custName,
        artisan_name: artName,
        artisan_id: req.artisan_id,
        location: req.location,
        status: req.status,
        negotiation_status: req.negotiation_status,
        estimated_price: req.estimated_price,
        final_agreed_amount: req.final_agreement?.locked
          ? req.final_agreement.agreed_amount_ngn
          : null,
        dispute_status: dispute ? dispute.status : 'none',
        preferred_date: req.preferred_date,
        last_activity_at: req.last_activity_at ?? req.updated_at ?? req.created_at,
        description: req.description,
        created_at: req.created_at,
        is_demonstration: req.id.startsWith('req-'),
      };
    });

    const hasDisputeSample = mapped.some((r) => r.id === 'req-demo-dispute');
    if (!hasDisputeSample) {
      const fallbackDispute = getAdminServiceRequests().find((r) => r.id === 'req-demo-dispute');
      if (fallbackDispute) mapped.push(fallbackDispute);
    }
    return mapped;
  } catch {
    return getAdminServiceRequests();
  }
}

export async function fetchAdminRequestDetail(
  token: string,
  requestId: string
): Promise<AdminNegotiationDetailPayload> {
  const res = await api.get<AdminNegotiationDetailPayload>(
    `/api/v1/admin/requests/${encodeURIComponent(requestId)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}

export function getAdminReviews(): AdminReviewRecord[] {
  const db = getMockDb();
  return db.reviews.map((rev) => {
    const cust = db.profiles.find((p) => p.user_id === rev.customer_id);
    const art = db.artisanProfiles.find((a) => a.id === rev.artisan_id);
    return {
      id: rev.id,
      artisan_id: rev.artisan_id,
      artisan_name: art?.business_name ?? 'Artisan',
      customer_name: cust ? `${cust.first_name} ${cust.last_name}`.trim() : 'Customer',
      rating: rev.rating,
      comment: rev.comment,
      status: 'published',
      created_at: rev.created_at,
      is_demonstration: true,
    };
  });
}

export function getAdminBusinesses() {
  return getMockDb().businesses;
}

export async function fetchAdminBusinesses(token: string): Promise<BusinessProfile[]> {
  const res = await api.get<BusinessProfile[]>('/api/v1/admin/businesses', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function moderateAdminBusiness(
  token: string,
  businessId: string,
  payload: { action: 'approve' | 'reject' | 'suspend'; admin_notes?: string }
): Promise<{ business: BusinessProfile; message: string }> {
  const res = await api.patch<BusinessProfile>(`/api/v1/admin/businesses/${businessId}`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    business: res.data,
    message: res.message ?? 'Business status updated',
  };
}

export function getAdminJobs() {
  return getMockDb().jobVacancies;
}

export function getAdminJobRequests() {
  return getMockDb().jobPublicationRequests;
}

export async function moderateAdminJobRequest(
  token: string,
  requestId: string,
  payload: { action: 'approve' | 'confirm_payment' | 'reject'; admin_notes?: string }
): Promise<{ request: JobPublicationRequest; message: string }> {
  const res = await api.patch<JobPublicationRequest>(
    `/api/v1/admin/job-requests/${encodeURIComponent(requestId)}`,
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    request: res.data,
    message: res.message ?? 'Job publication request updated.',
  };
}

export function getAdminAdvertisements() {
  return getMockDb().advertisements;
}

export async function fetchAdminAdvertisements(token: string): Promise<AdvertisementRequest[]> {
  const res = await api.get<AdvertisementRequest[]>('/api/v1/admin/advertisements', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function moderateAdminAdvertisement(
  token: string,
  adId: string,
  payload: { action: 'confirm_payment' | 'approve_content' | 'publish' | 'reject'; admin_notes?: string }
): Promise<{ advertisement: AdvertisementRequest; message: string }> {
  const res = await api.patch<AdvertisementRequest>(
    `/api/v1/admin/advertisements/${adId}`,
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    advertisement: res.data,
    message: res.message ?? 'Advertisement updated',
  };
}

export function getAdminReports() {
  return DEMO_REPORTS;
}

export const DEMO_ADMIN_TEAM: AdminTeamMember[] = [
  {
    id: 'adm-1',
    user_id: 'admin-1',
    first_name: 'Sadiq',
    last_name: 'Bello',
    email: 'superadmin@handyng.ng',
    admin_tier: 'super_admin',
    permissions: ALL_ADMIN_PERMISSIONS,
    status: 'active',
    assigned_by: null,
    created_at: '2026-01-05T08:00:00.000Z',
    last_active_at: '2026-02-20T12:00:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'adm-2',
    user_id: 'admin-2',
    first_name: 'Amina',
    last_name: 'Danladi',
    email: 'amina.ops@handyng.ng',
    admin_tier: 'assigned_admin',
    permissions: ['can_verify_artisans', 'can_view_users'],
    status: 'active',
    assigned_by: 'Sadiq Bello',
    created_at: '2026-01-22T10:30:00.000Z',
    last_active_at: '2026-02-20T09:40:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'adm-3',
    user_id: 'admin-3',
    first_name: 'Chukwuemeka',
    last_name: 'Okafor',
    email: 'finance.ops@handyng.ng',
    admin_tier: 'assigned_admin',
    permissions: ['can_confirm_manual_payments', 'can_manage_jobs_ads'],
    status: 'active',
    assigned_by: 'Sadiq Bello',
    created_at: '2026-02-02T14:00:00.000Z',
    last_active_at: '2026-02-19T16:15:00.000Z',
    is_demonstration: true,
  },
];

export const DEMO_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    actor_id: 'admin-2',
    actor_name: 'Amina Danladi',
    actor_email: 'amina.ops@handyng.ng',
    actor_tier: 'assigned_admin',
    category: 'verification',
    action: 'Approved Artisan ID Verification',
    target_type: 'artisan_profile',
    target_id: 'art-1',
    target_label: 'Usman Musa Plumbing',
    details: 'Confirmed NIN slip and Jalingo workshop utility bill.',
    created_at: '2026-02-19T15:20:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'aud-2',
    actor_id: 'admin-3',
    actor_name: 'Chukwuemeka Okafor',
    actor_email: 'finance.ops@handyng.ng',
    actor_tier: 'assigned_admin',
    category: 'payments',
    action: 'Confirmed Bank Transfer for Sponsored Ad',
    target_type: 'advertisement',
    target_id: 'ad-1',
    target_label: 'Barde Tools & Building Supply (₦15,000)',
    details: 'Matched transfer ref HNG-AD-1002 and published 30-day listing.',
    created_at: '2026-02-18T11:10:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'aud-3',
    actor_id: 'admin-1',
    actor_name: 'Sadiq Bello',
    actor_email: 'superadmin@handyng.ng',
    actor_tier: 'super_admin',
    category: 'admin_team',
    action: 'Assigned Moderator Permissions',
    target_type: 'admin_user',
    target_id: 'adm-3',
    target_label: 'Chukwuemeka Okafor',
    details: 'Granted can_confirm_manual_payments and can_manage_jobs_ads.',
    created_at: '2026-02-02T14:05:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'aud-4',
    actor_id: 'admin-1',
    actor_name: 'Sadiq Bello',
    actor_email: 'superadmin@handyng.ng',
    actor_tier: 'super_admin',
    category: 'moderation',
    action: 'Resolved Service Request Report',
    target_type: 'report',
    target_id: 'rep-1',
    target_label: 'Kitchen sink pipe leaking — Delay follow-up',
    details: 'Both parties confirmed job completion; closed report with notes.',
    created_at: '2026-02-10T09:30:00.000Z',
    is_demonstration: true,
  },
];

export function getAdminDisputes(): DisputeRecord[] {
  return DEMO_DISPUTES.map((d) => ({ ...d }));
}

export function getAdminTransactions(): PaymentTransaction[] {
  return getMockDb().transactions.map((t) => ({ ...t }));
}

export function getAdminTeamMembers(): AdminTeamMember[] {
  return DEMO_ADMIN_TEAM.map((m) => ({ ...m, permissions: [...m.permissions] }));
}

export function getAdminAuditLogs(): AuditLogEntry[] {
  const db = getMockDb();
  if (db.auditLogs.length > 0) {
    return db.auditLogs.map((l) => ({ ...l }));
  }
  return DEMO_AUDIT_LOGS.map((l) => ({ ...l }));
}

/**
 * Clean frontend integration boundary for admin moderation endpoints
 * pending backend implementation (user status, jobs, ads, reviews, reports, settings, team, payments).
 */
export async function submitAdminModerationAction(
  actionDescription: string
): Promise<AdminActionResult> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message: `"${actionDescription}" is awaiting backend admin API connection. No server-side state was modified.`,
  };
}
