import { api } from '@/lib/api';
import type { JobSeekerProfile, JobSeekerVisibilityRecord } from '@/types/opportunities';
import type { JobSeekerPackageConfig, PaymentMethod } from '@/types/marketplace';

export async function fetchMyJobSeekerWorkspace(token: string): Promise<{
  profile: JobSeekerProfile;
  packages: JobSeekerPackageConfig[];
  subscriptions: JobSeekerVisibilityRecord[];
  discoverable_employers: Array<{
    id: string;
    name: string;
    category: string;
    location: string;
    contact_phone: string;
    active_vacancies_count: number;
  }>;
}> {
  const res = await api.get<{
    profile: JobSeekerProfile;
    packages: JobSeekerPackageConfig[];
    subscriptions: JobSeekerVisibilityRecord[];
    discoverable_employers: Array<{
      id: string;
      name: string;
      category: string;
      location: string;
      contact_phone: string;
      active_vacancies_count: number;
    }>;
  }>('/api/v1/job-seeker/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function updateMyJobSeekerProfile(
  token: string,
  payload: Partial<
    Pick<
      JobSeekerProfile,
      | 'full_name'
      | 'headline'
      | 'trade_focus'
      | 'skills'
      | 'experience_years'
      | 'experience_level'
      | 'qualifications'
      | 'preferred_employment_types'
      | 'location'
      | 'lgas'
      | 'bio'
      | 'contact_phone'
      | 'contact_email'
      | 'discoverable_to_employers'
      | 'availability'
    >
  >
): Promise<{ profile: JobSeekerProfile; message: string }> {
  const res = await api.patch<JobSeekerProfile>('/api/v1/job-seeker/me', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    profile: res.data,
    message: res.message || 'Job-seeker profile updated.',
  };
}

export async function purchaseJobSeekerVisibility(
  token: string,
  input: {
    package_id: 'js_standard_free' | 'js_featured_14' | 'js_featured_30';
    method: PaymentMethod;
    payment_reference?: string;
    discount_code?: string;
  }
): Promise<{ record: JobSeekerVisibilityRecord; message: string }> {
  const res = await api.post<JobSeekerVisibilityRecord>('/api/v1/job-seeker/visibility', input, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    record: res.data,
    message: res.message || 'Job-seeker visibility package updated.',
  };
}

export async function fetchDiscoverableJobSeekers(
  token: string,
  filter?: { search?: string; trade?: string; lga?: string }
): Promise<JobSeekerProfile[]> {
  const params = new URLSearchParams();
  if (filter?.search) params.set('search', filter.search);
  if (filter?.trade) params.set('trade', filter.trade);
  if (filter?.lga) params.set('lga', filter.lga);
  const query = params.toString() ? `?${params.toString()}` : '';
  const res = await api.get<JobSeekerProfile[]>(`/api/v1/employer/candidates${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return Array.isArray(res.data) ? res.data : [];
}
