import { api } from '@/lib/api';
import { getMockDb } from '@/lib/mockStore';
import type { ServiceWithArtisan } from '@/components/discovery/CategoryDetailClient';
import {
  AdPlacementType,
  AdvertisementRequest,
  BUSINESS_SUBSCRIPTION_PLANS,
  BusinessPlanId,
  BusinessProfile,
  BusinessSubscriptionPlan,
  EmploymentType,
  JobPublicationRequest,
  JobVacancy,
  PlatformReport,
} from '@/types/opportunities';

export { BUSINESS_SUBSCRIPTION_PLANS };

export const DEMO_JOBS: JobVacancy[] = [
  {
    id: 'job-jalingo-1',
    title: 'Workshop Electrical Technician',
    employer_name: 'Suleiman Solar & Electrical Works',
    business_name: 'Suleiman Solar & Electrical Works',
    category: 'Electrical & Solar',
    location: 'Sabon Gari, Jalingo, Taraba State',
    employment_type: 'Full-time',
    salary_range: '₦75,000 – ₦110,000 / month',
    description:
      'Seeking a dependable electrical technician experienced in residential conduit wiring, inverter setup, and distribution board maintenance across Jalingo.',
    requirements: [
      'Minimum 2 years hands-on electrical installation experience',
      'Familiarity with hybrid inverters and changeover switches',
      'Ability to travel cleanly within Jalingo and Wukari',
    ],
    contact_phone: '+234 803 412 8890',
    contact_email: 'jobs@suleimansolar.example.ng',
    contact_instructions:
      'Call between 9:00 AM and 5:00 PM or visit the Sabon Gari workshop opposite Total Filling Station.',
    published_at: '2026-02-12T09:00:00.000Z',
    status: 'published',
    is_demonstration: true,
  },
  {
    id: 'job-jalingo-2',
    title: 'Apprentice Furniture Maker & Joiner',
    employer_name: 'Taraba Timber & Modern Woodcraft',
    business_name: 'Taraba Timber & Modern Woodcraft',
    category: 'Carpentry & Furniture',
    location: 'Mile Six, Jalingo, Taraba State',
    employment_type: 'Apprenticeship',
    salary_range: '₦35,000 monthly stipend + training',
    description:
      'Hands-on workshop apprenticeship covering wardrobe fitting, kitchen cabinetry, door hanging, and finishing tools under a master carpenter.',
    requirements: [
      'Punctual, eager to learn woodworking & measurements',
      'Resident in or able to commute daily to Mile Six, Jalingo',
    ],
    contact_phone: '+234 806 239 4412',
    contact_email: null,
    contact_instructions:
      'Call the workshop lead directly to schedule a brief in-person workshop introduction.',
    published_at: '2026-02-10T11:30:00.000Z',
    status: 'published',
    is_demonstration: true,
  },
  {
    id: 'job-jalingo-3',
    title: 'AC & Refrigerator Servicing Assistant',
    employer_name: 'Danbaba Cooling Services',
    business_name: 'Danbaba Cooling Services',
    category: 'AC & Refrigeration',
    location: 'GRA, Jalingo, Taraba State',
    employment_type: 'Part-time',
    salary_range: '₦55,000 – ₦80,000 / month',
    description:
      'Part-time field assistant needed for split AC chemical washing, routine office maintenance contracts, and compressor diagnostics in GRA and Mayo Dassa.',
    requirements: [
      'Basic familiarity with split-unit AC servicing and safety',
      'Polite communication with residential and office clients',
    ],
    contact_phone: '+234 805 718 9021',
    contact_email: 'danbabacooling@example.ng',
    contact_instructions:
      'Send a brief WhatsApp message or call with your prior service experience.',
    published_at: '2026-02-08T14:15:00.000Z',
    status: 'published',
    is_demonstration: true,
  },
  {
    id: 'job-wukari-4',
    title: 'Building Site Plumber (Short-Term Project)',
    employer_name: 'Kwararafa Estate Contractors',
    business_name: 'Kwararafa Estate Contractors',
    category: 'Plumbing',
    location: 'Wukari Road, Taraba State',
    employment_type: 'Contract',
    salary_range: '₦180,000 project contract',
    description:
      'Contract opportunity for an experienced plumber to handle first-fix piping and bathroom fittings for a 4-unit residential block.',
    requirements: [
      'Proven experience reading basic plumbing layouts and pressure testing',
      'Own essential hand tools; materials supplied on site',
    ],
    contact_phone: '+234 802 914 3307',
    contact_email: 'site@kwararafacontractors.example.ng',
    contact_instructions:
      'Contact the project supervisor directly to arrange site inspection along Wukari Road.',
    published_at: '2026-02-06T08:45:00.000Z',
    status: 'published',
    is_demonstration: true,
  },
  {
    id: 'job-jalingo-5',
    title: 'Hardware Shop Counter & Inventory Attendant',
    employer_name: 'Barde Tools & Building Supply',
    business_name: 'Barde Tools & Building Supply',
    category: 'Retail & Supply',
    location: 'Hammaruwa Way, Jalingo, Taraba State',
    employment_type: 'Full-time',
    salary_range: '₦60,000 – ₦75,000 / month',
    description:
      'Assist local artisans and contractors purchasing plumbing fittings, electrical cables, paints, and power tools at our Hammaruwa Way counter.',
    requirements: [
      'Basic numeracy, stock record keeping, and polite customer service',
      'Knowledge of hardware or building materials is an advantage',
    ],
    contact_phone: '+234 809 305 1184',
    contact_email: 'hr@bardetools.example.ng',
    contact_instructions:
      'Drop by the store on Hammaruwa Way between 10:00 AM and 3:00 PM or call to inquire.',
    published_at: '2026-02-04T10:00:00.000Z',
    status: 'published',
    is_demonstration: true,
  },
];

export const DEMO_JOB_REQUESTS: JobPublicationRequest[] = [
  {
    id: 'jreq-1',
    requester_name: 'Alhaji Musa Ibrahim',
    requester_email: 'musa.ibrahim@example.ng',
    employer_name: 'Nukkai Auto Diagnostics',
    title: 'Junior Automotive Electrician',
    category: 'Mechanic & Auto',
    location: 'Nukkai, Jalingo, Taraba State',
    employment_type: 'Full-time',
    salary_range: '₦70,000 – ₦95,000 / month',
    description:
      'Looking for an auto-electrician conversant with OBD scanners, alternators, and wiring harnesses for Toyota and Honda vehicles.',
    requirements: [
      '2+ years workshop experience',
      'Must reside within Jalingo',
    ],
    contact_phone: '+234 803 880 1245',
    contact_email: 'nukkaiauto@example.ng',
    contact_instructions: 'Call between 8:30 AM and 4:00 PM for workshop trial date.',
    submitted_at: '2026-02-14T11:20:00.000Z',
    payment_status: 'confirmed',
    status: 'pending',
    admin_notes: null,
    is_demonstration: true,
  },
  {
    id: 'jreq-2',
    requester_name: 'Grace Yakubu',
    requester_email: 'grace.yakubu@example.ng',
    employer_name: 'Mayo Dassa Tailoring Hub',
    title: 'Experienced Seamstress / Pattern Cutter',
    category: 'Tailoring',
    location: 'Mayo Dassa, Jalingo, Taraba State',
    employment_type: 'Full-time',
    salary_range: '₦65,000 + commission',
    description:
      'Busy tailoring studio seeking an experienced cutter and finisher for ladies corporate and occasion wear.',
    requirements: ['Clean neat finishing on industrial machines'],
    contact_phone: '+234 806 544 7710',
    contact_email: null,
    contact_instructions: 'Call or visit behind Mayo Dassa Primary School junction.',
    submitted_at: '2026-02-13T16:10:00.000Z',
    payment_status: 'awaiting_payment',
    status: 'pending',
    admin_notes: null,
    is_demonstration: true,
  },
];

export const DEMO_BUSINESSES: BusinessProfile[] = [
  {
    id: 'biz-1',
    name: 'Barde Tools & Building Supply',
    category: 'Hardware & Power Tools',
    owner_name: 'Ibrahim Barde',
    location: 'Hammaruwa Way, Jalingo',
    city: 'Jalingo',
    state: 'Taraba',
    description:
      'Authorized distributor of electrical fittings, plumbing pipes, submersible pumps, and carpentry power tools across Taraba State.',
    contact_phone: '+234 809 305 1184',
    contact_email: 'sales@bardetools.example.ng',
    status: 'active',
    active_ads_count: 1,
    created_at: '2026-01-20T10:00:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'biz-2',
    name: 'Zing Solar & Inverter Depot',
    category: 'Solar & Electrical Supplies',
    owner_name: 'Hauwa Danjuma',
    location: 'Palace Way, Jalingo',
    city: 'Jalingo',
    state: 'Taraba',
    description:
      'Tubular batteries, monocrystalline solar panels, and MPPT charge controllers with installer support across Taraba and Adamawa.',
    contact_phone: '+234 803 611 9034',
    contact_email: 'orders@zingsolar.example.ng',
    status: 'active',
    active_ads_count: 1,
    created_at: '2026-01-26T14:30:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'biz-3',
    name: 'Jalingo Paints & Interiors',
    category: 'Paints & Surface Finishes',
    owner_name: 'Emeka Obi',
    location: 'Barde Way, Jalingo',
    city: 'Jalingo',
    state: 'Taraba',
    description:
      'Weather-resistant exterior paints, satin emulsions, POP cement, and painter accessories for contractors and homeowners.',
    contact_phone: '+234 805 492 2108',
    contact_email: null,
    status: 'pending_review',
    active_ads_count: 0,
    created_at: '2026-02-11T09:15:00.000Z',
    is_demonstration: true,
  },
];

export const DEMO_ADVERTISEMENTS: AdvertisementRequest[] = [
  {
    id: 'ad-2',
    business_id: 'biz-2',
    business_name: 'Zing Solar & Inverter Depot',
    contact_name: 'Hauwa Danjuma',
    contact_phone: '+234 803 611 9034',
    contact_email: 'orders@zingsolar.example.ng',
    ad_type: 'shop_spotlight',
    title: 'Wholesale Solar Panels & Lithium Batteries',
    headline: 'Same-day dispatch across Jalingo, Wukari & Bali',
    description:
      'Genuine solar packages for homes, clinics, and workshops with warranty documentation.',
    target_location: 'Taraba State',
    duration_label: '30 days',
    fee_ngn: 30000,
    plan_id: 'spotlight',
    visibility_tier: 'spotlight',
    visibility_rank: 3,
    content_approved: true,
    payment_method: 'manual_transfer',
    submitted_at: '2026-02-05T13:45:00.000Z',
    payment_status: 'confirmed',
    status: 'published',
    admin_notes: 'Approved after Top Spotlight subscription confirmation.',
    is_demonstration: true,
  },
  {
    id: 'ad-1',
    business_id: 'biz-1',
    business_name: 'Barde Tools & Building Supply',
    contact_name: 'Ibrahim Barde',
    contact_phone: '+234 809 305 1184',
    contact_email: 'sales@bardetools.example.ng',
    ad_type: 'equipment_tools',
    title: 'Original Plumbing & Carpentry Power Tools in Jalingo',
    headline: '10% trade discount for verified HandyNG artisans',
    description:
      'Stock up on cordless drills, pressure pumps, PVC fittings, and safety gear at Hammaruwa Way, Jalingo.',
    target_location: 'Jalingo & Taraba State',
    duration_label: '30 days',
    fee_ngn: 15000,
    plan_id: 'growth',
    visibility_tier: 'featured',
    visibility_rank: 2,
    content_approved: true,
    payment_method: 'manual_transfer',
    submitted_at: '2026-02-01T10:00:00.000Z',
    payment_status: 'confirmed',
    status: 'published',
    admin_notes: 'Verified physical store on Hammaruwa Way and confirmed Featured subscription.',
    is_demonstration: true,
  },
  {
    id: 'ad-3',
    business_id: 'biz-3',
    business_name: 'Jalingo Paints & Interiors',
    contact_name: 'Emeka Obi',
    contact_phone: '+234 805 492 2108',
    contact_email: null,
    ad_type: 'sponsored_service',
    title: 'Weather-Guard Exterior Paint Promo',
    headline: 'Free primer consultation for residential painting projects',
    description:
      'Visit Barde Way showroom for custom colour tinting and contractor bulk pricing.',
    target_location: 'Jalingo',
    duration_label: '30 days',
    fee_ngn: 7000,
    plan_id: 'starter',
    visibility_tier: 'standard',
    visibility_rank: 1,
    content_approved: true,
    payment_method: 'manual_transfer',
    submitted_at: '2026-02-14T08:30:00.000Z',
    payment_status: 'payment_verification_pending',
    status: 'payment_verification_pending',
    admin_notes: 'Listing copy approved; awaiting admin payment verification.',
    is_demonstration: true,
  },
];

export const DEMO_REPORTS: PlatformReport[] = [
  {
    id: 'rep-1',
    reporter_name: 'Tunde Bakare',
    reporter_email: 'customer@handyng.demo',
    target_type: 'request',
    target_id: 'req-1',
    target_label: 'Kitchen sink pipe leaking — Delay follow-up',
    reason: 'Scheduling communication delay',
    details:
      'Artisan requested a schedule shift by 2 hours on the morning of the job; resolved amicably after completion.',
    created_at: '2026-02-09T15:00:00.000Z',
    status: 'resolved',
    admin_notes: 'Both parties confirmed completion and 5-star review was submitted.',
    is_demonstration: true,
  },
  {
    id: 'rep-2',
    reporter_name: 'Salisu Adamu',
    reporter_email: 'salisu.adamu@example.ng',
    target_type: 'advertisement',
    target_id: 'ad-3',
    target_label: 'Paint pricing clarification request',
    reason: 'Clarify pricing validity window',
    details:
      'User asked whether bulk discount applies on single 20L buckets as shown in headline.',
    created_at: '2026-02-14T10:10:00.000Z',
    status: 'open',
    admin_notes: null,
    is_demonstration: true,
  },
];

export interface SubmitPreviewResult<T> {
  ok: false;
  persisted: false;
  unavailable: true;
  message: string;
  previewDraft: T;
}

export async function fetchFeaturedServices(limit = 6): Promise<ServiceWithArtisan[]> {
  try {
    const res = await api.get<ServiceWithArtisan[]>('/api/v1/services');
    return Array.isArray(res.data) ? res.data.slice(0, limit) : [];
  } catch {
    return [];
  }
}

export function getPublishedJobs(): { items: JobVacancy[]; isDemonstration: boolean } {
  const db = getMockDb();
  const list = db.jobVacancies.length > 0 ? db.jobVacancies : DEMO_JOBS;
  return {
    items: list
      .filter((job) => job.status === 'published')
      .sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0)),
    isDemonstration: true,
  };
}

export async function fetchPublishedJobs(): Promise<{ items: JobVacancy[]; isDemonstration: boolean }> {
  try {
    const res = await api.get<JobVacancy[]>('/api/v1/jobs/published');
    if (Array.isArray(res.data)) {
      return {
        items: res.data,
        isDemonstration: false,
      };
    }
  } catch {
    // Fallback to local store
  }
  return getPublishedJobs();
}

export function getPublishedJobById(id: string): JobVacancy | null {
  const db = getMockDb();
  const list = db.jobVacancies.length > 0 ? db.jobVacancies : DEMO_JOBS;
  return list.find((job) => job.id === id) ?? null;
}

export async function fetchPublishedJobById(id: string): Promise<JobVacancy | null> {
  try {
    const res = await api.get<JobVacancy>(`/api/v1/jobs/${encodeURIComponent(id)}`);
    if (res.data) return res.data;
  } catch {
    // Fallback to local store
  }
  return getPublishedJobById(id);
}

export function getPublishedAdvertisements(): AdvertisementRequest[] {
  const db = getMockDb();
  const list = db.advertisements.length > 0 ? db.advertisements : DEMO_ADVERTISEMENTS;
  return list
    .filter((ad) => ad.status === 'published')
    .sort((a, b) => (b.visibility_rank ?? 1) - (a.visibility_rank ?? 1));
}

export async function fetchPublishedAdvertisements(): Promise<AdvertisementRequest[]> {
  try {
    const res = await api.get<AdvertisementRequest[]>('/api/v1/ads/published');
    if (Array.isArray(res.data)) {
      return res.data;
    }
  } catch {
    // Fallback to demonstration items
  }
  return getPublishedAdvertisements();
}

export interface BusinessWorkspaceData {
  business: BusinessProfile | null;
  ads: AdvertisementRequest[];
  can_post: boolean;
  lock_reason: string | null;
  posts_used: number;
  post_limit: number;
  is_expired: boolean;
  plans: BusinessSubscriptionPlan[];
}

export async function fetchMyBusinessWorkspace(token: string): Promise<BusinessWorkspaceData> {
  const res = await api.get<BusinessWorkspaceData>('/api/v1/business/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function saveBusinessProfile(
  token: string,
  input: {
    name: string;
    category: string;
    location: string;
    city?: string;
    state?: string;
    description: string;
    contact_phone: string;
    contact_email?: string | null;
    logo_url?: string | null;
  }
): Promise<BusinessProfile> {
  const res = await api.patch<BusinessProfile>('/api/v1/business/me', input, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function subscribeBusinessPlan(
  token: string,
  input: {
    plan_id: BusinessPlanId;
    name: string;
    category: string;
    location: string;
    description: string;
    contact_phone: string;
    contact_email?: string | null;
    payment_method: string;
    payment_reference: string;
  }
): Promise<{ business: BusinessProfile; message: string }> {
  const res = await api.post<BusinessProfile>('/api/v1/business/subscribe', input, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    business: res.data,
    message:
      res.message ??
      'Business advertising package submitted. Pending payment verification and admin review.',
  };
}

export async function createBusinessAd(
  token: string,
  input: {
    ad_type: AdPlacementType;
    title: string;
    headline: string;
    description: string;
    target_location: string;
    scheduled_start?: string | null;
    contact_name?: string;
    contact_phone?: string;
    contact_email?: string | null;
    banner_url?: string | null;
    payment_method?: 'online_gateway' | 'manual_transfer';
  }
): Promise<{ advertisement: AdvertisementRequest; message: string }> {
  const res = await api.post<AdvertisementRequest>('/api/v1/business/ads', input, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    advertisement: res.data,
    message: res.message ?? 'Sponsored advertisement submitted.',
  };
}

export async function submitJobPublicationRequest(input: {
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
}): Promise<SubmitPreviewResult<JobPublicationRequest>> {
  const previewDraft: JobPublicationRequest = {
    id: `jreq-draft-${Date.now()}`,
    ...input,
    submitted_at: new Date().toISOString(),
    payment_status: 'pending_review',
    status: 'pending',
    admin_notes: null,
    is_demonstration: true,
  };

  return {
    ok: false,
    persisted: false,
    unavailable: true,
    previewDraft,
    message:
      'Vacancy publication submission is not yet connected to the backend database. No vacancy was persisted or charged.',
  };
}

export async function submitAdvertisementRequest(input: {
  business_name: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string | null;
  ad_type: AdPlacementType;
  title: string;
  headline: string;
  description: string;
  target_location: string;
  duration_label: string;
  fee_ngn: number;
}): Promise<SubmitPreviewResult<AdvertisementRequest>> {
  const previewDraft: AdvertisementRequest = {
    id: `ad-draft-${Date.now()}`,
    business_id: `biz-draft-${Date.now()}`,
    ...input,
    submitted_at: new Date().toISOString(),
    payment_status: 'pending_review',
    status: 'pending',
    admin_notes: null,
    is_demonstration: true,
  };

  return {
    ok: false,
    persisted: false,
    unavailable: true,
    previewDraft,
    message:
      'Sponsored advertisement submission is pending backend integration. HandyNG admins review requests and confirm offline payment before approval and publication.',
  };
}

export async function submitListingReportPreview(_input: {
  target_type: 'artisan' | 'service' | 'job' | 'advertisement';
  target_id: string;
  target_label: string;
  reason: string;
  details: string;
}): Promise<{ ok: false; persisted: false; unavailable: true; message: string }> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Your report has been prepared for the HandyNG Trust & Safety team. Backend report persistence endpoint (POST /api/v1/reports) is awaiting integration.',
  };
}
