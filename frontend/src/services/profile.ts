import { api, getApiBaseUrl } from '@/lib/api';
import { Profile, ArtisanProfile, ServiceArea } from '@/types/database';

// ── Customer profile ───────────────────────────────────────────

export interface UpdateProfilePayload {
  first_name?: string;
  last_name?: string;
  phone?: string | null;
  city?: string | null;
  state?: string | null;
  address?: string | null;
}

export async function fetchMyProfile(token: string): Promise<Profile> {
  const res = await api.get<Profile>('/api/v1/users/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function updateMyProfile(
  token: string,
  payload: UpdateProfilePayload
): Promise<Profile> {
  const res = await api.patch<Profile>('/api/v1/users/me', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

// ── Artisan profile ────────────────────────────────────────────

export interface UpdateArtisanPayload {
  business_name?: string | null;
  bio?: string | null;
  years_experience?: number | null;
  service_radius?: number | null;
}

export async function fetchMyArtisanProfile(token: string): Promise<ArtisanProfile> {
  const res = await api.get<ArtisanProfile>('/api/v1/artisans/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function updateMyArtisanProfile(
  token: string,
  payload: UpdateArtisanPayload
): Promise<ArtisanProfile> {
  const res = await api.patch<ArtisanProfile>('/api/v1/artisans/me', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

// ── Artisan service coverage areas ─────────────────────────────

export interface AddServiceAreaPayload {
  city: string;
  state: string;
  area?: string | null;
  radius_km?: number | null;
}

export async function fetchMyServiceAreas(token: string): Promise<ServiceArea[]> {
  const res = await api.get<ServiceArea[]>('/api/v1/artisans/me/areas', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function addMyServiceArea(
  token: string,
  payload: AddServiceAreaPayload
): Promise<ServiceArea> {
  const res = await api.post<ServiceArea>('/api/v1/artisans/me/areas', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function deleteMyServiceArea(token: string, areaId: string): Promise<void> {
  await api.delete<null>(`/api/v1/artisans/me/areas/${areaId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

// ── Avatar upload ──────────────────────────────────────────────

export async function uploadAvatar(token: string, file: File): Promise<{ avatar_url: string }> {
  const apiUrl = getApiBaseUrl();
  const form = new FormData();
  form.append('avatar', file);

  const res = await fetch(`${apiUrl}/api/v1/upload/avatar`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  const json = (await res.json()) as {
    success: boolean;
    data?: { avatar_url: string };
    error?: { message: string };
  };

  if (!json.success || !json.data) {
    throw new Error(json.error?.message ?? 'Upload failed');
  }

  return json.data;
}
