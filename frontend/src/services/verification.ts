import { api, ApiResponse } from '@/lib/api';
import { VerificationStatus } from '@/types/database';

export interface VerificationRequest {
  id: string;
  artisan_id: string;
  document_type: string;
  document_url: string;
  status: VerificationStatus;
  admin_notes: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  updated_at: string;
  signed_url?: string;
  artisan?: {
    id: string;
    business_name: string | null;
    user_id: string;
    bio?: string | null;
    years_experience?: number | null;
    services?: Array<{ id: string; name: string; description: string | null }>;
    service_areas?: Array<{ city: string; state: string; area: string | null }>;
    portfolio?: Array<{ id: string; title: string; image_url: string }>;
    user?: { first_name: string; last_name: string; email?: string } | null;
  } | null;
}

export interface MyVerificationStatus {
  verification_status: VerificationStatus;
  verification_submitted_at: string | null;
  latest_request: VerificationRequest | null;
}

export async function fetchMyVerificationStatus(token: string): Promise<MyVerificationStatus> {
  const response = await api.get<MyVerificationStatus>('/api/v1/verification/status', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function submitVerification(
  token: string,
  documentType: string,
  file: File
): Promise<VerificationRequest> {
  const apiUrl = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3001';
  const form = new FormData();
  form.append('document_type', documentType);
  form.append('document', file);

  const response = await fetch(`${apiUrl}/api/v1/verification`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const result = (await response.json()) as ApiResponse<VerificationRequest>;
  if (!result.success) {
    throw new Error(result.error.message);
  }
  return result.data;
}

export async function fetchVerificationRequests(
  token: string,
  status: VerificationStatus
): Promise<VerificationRequest[]> {
  const response = await api.get<VerificationRequest[]>(
    `/api/v1/admin/verification?status=${encodeURIComponent(status)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
}

export async function fetchVerificationRequest(
  token: string,
  requestId: string
): Promise<VerificationRequest> {
  const response = await api.get<VerificationRequest>(
    `/api/v1/admin/verification/${encodeURIComponent(requestId)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
}

export async function reviewVerification(
  token: string,
  requestId: string,
  status: 'verified' | 'rejected',
  adminNotes?: string
): Promise<VerificationRequest> {
  const response = await api.patch<VerificationRequest>(
    `/api/v1/admin/verification/${encodeURIComponent(requestId)}`,
    { status, admin_notes: adminNotes ?? null },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
}
