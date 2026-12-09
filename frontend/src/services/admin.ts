import { api } from '@/lib/api';
import { getMockDb } from '@/lib/mockStore';
import { fetchArtisans, ArtisanListItem } from '@/services/artisans';
import { fetchVerificationRequests, VerificationRequest } from '@/services/verification';
import {
  DEMO_ADVERTISEMENTS,
  DEMO_BUSINESSES,
  DEMO_JOBS,
  DEMO_JOB_REQUESTS,
  DEMO_REPORTS,
  fetchFeaturedServices,
} from '@/services/opportunities';
import { deriveCapabilitiesFromProfile, CapabilityId } from '@/types/capabilities';
import type { MarketplaceStatus } from '@/components/ui/Badge';
import type { UserRole, VerificationStatus } from '@/types/database';
import type { ServiceWithArtisan } from '@/components/discovery/CategoryDetailClient';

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
  title: string;
  customer_name: string;
  artisan_name: string;
  artisan_id: string;
  location: string;
  status: MarketplaceStatus;
  estimated_price: number | null;
  preferred_date: string | null;
  description: string;
  created_at: string;
  is_demonstration: boolean;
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

  return {
    pendingVerifications: pending,
    verifiedCount: verified.length,
    rejectedCount: rejected.length,
    artisansTotal: artisansRes.total || artisansRes.items.length,
    servicesTotal: services.length,
    usersTotal: users.length,
    serviceRequestsTotal: getAdminServiceRequests().length,
    pendingJobRequests: DEMO_JOB_REQUESTS.filter((j) => j.status === 'pending').length,
    pendingAdRequests: DEMO_ADVERTISEMENTS.filter(
      (a) => a.status === 'pending' || a.status === 'awaiting_payment'
    ).length,
    publishedAdsCount: DEMO_ADVERTISEMENTS.filter((a) => a.status === 'published').length,
    openReportsCount: DEMO_REPORTS.filter(
      (r) => r.status === 'open' || r.status === 'investigating'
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
    return {
      id: req.id,
      title: req.title,
      customer_name: cust ? `${cust.first_name} ${cust.last_name}`.trim() : 'Customer',
      artisan_name: art?.business_name ?? 'Artisan',
      artisan_id: req.artisan_id,
      location: req.location,
      status: req.status,
      estimated_price: req.estimated_price,
      preferred_date: req.preferred_date,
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
      title: 'Solar inverter battery wiring check',
      customer_name: 'Tunde Bakare',
      artisan_name: 'BelloPower Electrical & Solar',
      artisan_id: 'art-2',
      location: 'GRA, Jalingo, Taraba State',
      status: 'disputed',
      estimated_price: 25000,
      preferred_date: '2026-02-12',
      description:
        'Changeover switch tripping under load; awaiting admin follow-up on agreed scope.',
      created_at: '2026-02-11T10:00:00.000Z',
      is_demonstration: true,
    },
  ];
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
  return DEMO_BUSINESSES;
}

export function getAdminJobs() {
  return DEMO_JOBS;
}

export function getAdminJobRequests() {
  return DEMO_JOB_REQUESTS;
}

export function getAdminAdvertisements() {
  return DEMO_ADVERTISEMENTS;
}

export function getAdminReports() {
  return DEMO_REPORTS;
}

/**
 * Clean frontend integration boundary for admin moderation endpoints
 * pending backend implementation (user status, jobs, ads, reviews, reports, settings).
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
