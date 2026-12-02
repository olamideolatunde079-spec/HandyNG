import { supabaseAdmin } from '../config/supabase';
import { ApiError } from '../middleware/errorHandler';
import { VerificationRequest } from '../types/database';
import {
  uploadVerificationDocument,
  getSignedDocumentUrl,
  deleteVerificationDocument,
} from './storage.service';
import { SubmitVerificationInput, ReviewVerificationInput } from '../validators/verification.validator';

export interface PopulatedVerificationRequest extends VerificationRequest {
  artisan?: {
    id: string;
    business_name: string | null;
    user_id: string;
    bio?: string | null;
    years_experience?: number | null;
    services?: Array<{ id: string; name: string; description: string | null }>;
    service_areas?: Array<{ city: string; state: string; area: string | null }>;
    portfolio?: Array<{ id: string; title: string; image_url: string }>;
    user?: {
      first_name: string;
      last_name: string;
      email?: string;
    } | null;
  } | null;
  signed_url?: string;
}

/**
 * Artisan submits a verification document.
 * Only one pending submission is allowed at a time.
 */
export async function submitVerification(
  artisanUserId: string,
  input: SubmitVerificationInput,
  fileBuffer: Buffer,
  fileMimetype: string
): Promise<VerificationRequest> {
  const { data: ap, error: apErr } = await supabaseAdmin
    .from('artisan_profiles')
    .select('id, verification_status')
    .eq('user_id', artisanUserId)
    .single();

  if (apErr || !ap) {
    throw new ApiError(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');
  }

  if (ap.verification_status === 'verified') {
    throw new ApiError(400, 'ALREADY_VERIFIED', 'Your profile is already verified');
  }

  // Upload first. If the database operation fails, we remove this file.
  const documentPath = await uploadVerificationDocument(
    ap.id,
    fileBuffer,
    fileMimetype,
    input.document_type
  );

  const { data, error } = await supabaseAdmin.rpc('submit_verification_request', {
    p_artisan_id: ap.id,
    p_document_type: input.document_type,
    p_document_url: documentPath,
  });

  if (error || !data) {
    // Preserve the database error even if storage cleanup also fails.
    try {
      await deleteVerificationDocument(documentPath);
    } catch (cleanupError) {
      console.error(
        '[Verification] Could not clean up uploaded document after failed submission:',
        cleanupError
      );
    }

    if (error?.code === '23505') {
      throw new ApiError(
        409,
        'PENDING_SUBMISSION_EXISTS',
        'You already have a pending verification request. Please wait for admin review.'
      );
    }

    throw new ApiError(
      500,
      'DB_ERROR',
      'Failed to submit verification. Please try again.'
    );
  }

  const request = Array.isArray(data) ? data[0] : data;

  if (!request) {
    try {
      await deleteVerificationDocument(documentPath);
    } catch (cleanupError) {
      console.error(
        '[Verification] Could not clean up uploaded document after empty database response:',
        cleanupError
      );
    }

    throw new ApiError(500, 'DB_ERROR', 'The verification request could not be confirmed.');
  }

  return request as VerificationRequest;
}

/**
 * Get verification status for the authenticated artisan.
 */
export async function getMyVerificationStatus(artisanUserId: string): Promise<{
  verification_status: string;
  verification_submitted_at: string | null;
  latest_request: VerificationRequest | null;
}> {
  const { data: ap, error: apErr } = await supabaseAdmin
    .from('artisan_profiles')
    .select('id, verification_status, verification_submitted_at')
    .eq('user_id', artisanUserId)
    .single();

  if (apErr || !ap) {
    throw new ApiError(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');
  }

  const { data: latestReq } = await supabaseAdmin
    .from('verification_requests')
    .select('*')
    .eq('artisan_id', ap.id)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    verification_status: ap.verification_status,
    verification_submitted_at: ap.verification_submitted_at,
    latest_request: latestReq ?? null,
  };
}

/**
 * Admin: list all verification requests with optional status filter.
 */
export async function listVerificationRequests(
  statusFilter?: string
): Promise<PopulatedVerificationRequest[]> {
  let query = supabaseAdmin
    .from('verification_requests')
    .select('*, artisan_profiles(id, business_name, user_id)')
    .order('submitted_at', { ascending: true });

  if (statusFilter) {
    query = query.eq('status', statusFilter);
  }

  const { data, error } = await query;

  if (error) {
    throw new ApiError(500, 'DB_ERROR', `Failed to list verification requests: ${error.message}`);
  }

  const rows = (data ?? []) as unknown as Array<
    VerificationRequest & {
      artisan_profiles: { id: string; business_name: string | null; user_id: string } | null;
    }
  >;

  // Batch-fetch artisan user profiles
  const userIds = rows
    .map((r) => r.artisan_profiles?.user_id)
    .filter((id): id is string => Boolean(id));

  const profileMap = new Map<string, { first_name: string; last_name: string }>();
  if (userIds.length > 0) {
    const { data: profs } = await supabaseAdmin
      .from('profiles')
      .select('user_id, first_name, last_name')
      .in('user_id', userIds);
    for (const p of (profs ?? []) as Array<{
      user_id: string;
      first_name: string;
      last_name: string;
    }>) {
      profileMap.set(p.user_id, { first_name: p.first_name, last_name: p.last_name });
    }
  }

  return rows.map((r) => ({
    id: r.id,
    artisan_id: r.artisan_id,
    document_type: r.document_type,
    document_url: r.document_url,
    status: r.status,
    admin_notes: r.admin_notes,
    submitted_at: r.submitted_at,
    reviewed_at: r.reviewed_at,
    reviewed_by: r.reviewed_by,
    updated_at: r.updated_at,
    artisan: r.artisan_profiles
      ? {
          id: r.artisan_profiles.id,
          business_name: r.artisan_profiles.business_name,
          user_id: r.artisan_profiles.user_id,
          user: r.artisan_profiles.user_id ? profileMap.get(r.artisan_profiles.user_id) ?? null : null,
        }
      : null,
  }));
}

/**
 * Admin: get single verification request with signed document URL.
 */
export async function getVerificationRequest(
  requestId: string
): Promise<PopulatedVerificationRequest> {
  const { data: vr, error } = await supabaseAdmin
    .from('verification_requests')
    .select('*, artisan_profiles(id, business_name, user_id, bio, years_experience)')
    .eq('id', requestId)
    .single();

  if (error || !vr) {
    throw new ApiError(404, 'NOT_FOUND', 'Verification request not found');
  }

  const row = vr as unknown as VerificationRequest & {
    artisan_profiles: {
      id: string;
      business_name: string | null;
      user_id: string;
      bio: string | null;
      years_experience: number | null;
    } | null;
  };

  // Generate a 1-hour signed URL for the admin to view the document
  const signed_url = await getSignedDocumentUrl(row.document_url, 3600);

  let artisanUser: { first_name: string; last_name: string } | null = null;
  if (row.artisan_profiles?.user_id) {
    const { data: prof } = await supabaseAdmin
      .from('profiles')
      .select('first_name, last_name')
      .eq('user_id', row.artisan_profiles.user_id)
      .single();
    artisanUser = prof ?? null;
  }

  const artisanId = row.artisan_profiles?.id;
  const [servicesResult, areasResult, portfolioResult] = artisanId
    ? await Promise.all([
        supabaseAdmin
          .from('services')
          .select('id, name, description')
          .eq('artisan_id', artisanId)
          .eq('is_active', true),
        supabaseAdmin
          .from('service_areas')
          .select('city, state, area')
          .eq('artisan_id', artisanId),
        supabaseAdmin
          .from('portfolio_items')
          .select('id, title, image_url')
          .eq('artisan_id', artisanId),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return {
    id: row.id,
    artisan_id: row.artisan_id,
    document_type: row.document_type,
    document_url: row.document_url,
    status: row.status,
    admin_notes: row.admin_notes,
    submitted_at: row.submitted_at,
    reviewed_at: row.reviewed_at,
    reviewed_by: row.reviewed_by,
    updated_at: row.updated_at,
    signed_url,
    artisan: row.artisan_profiles
      ? {
          id: row.artisan_profiles.id,
          business_name: row.artisan_profiles.business_name,
          user_id: row.artisan_profiles.user_id,
          bio: row.artisan_profiles.bio,
          years_experience: row.artisan_profiles.years_experience,
          services: servicesResult.data ?? [],
          service_areas: areasResult.data ?? [],
          portfolio: portfolioResult.data ?? [],
          user: artisanUser,
        }
      : null,
  };
}

/**
 * Admin: approve or reject a verification request.
 * Updating artisan_profiles.verification_status accordingly.
 */
export async function reviewVerificationRequest(
  requestId: string,
  adminUserId: string,
  input: ReviewVerificationInput
): Promise<VerificationRequest> {
  const { data, error } = await supabaseAdmin.rpc('review_verification_request', {
    p_request_id: requestId,
    p_admin_user_id: adminUserId,
    p_status: input.status,
    p_admin_notes: input.admin_notes ?? null,
  });

  if (error || !data) {
    const message = error?.message?.toLowerCase() ?? '';

    if (message.includes('verification request not found')) {
      throw new ApiError(404, 'NOT_FOUND', 'Verification request not found');
    }

    if (message.includes('already been reviewed')) {
      throw new ApiError(
        409,
        'ALREADY_REVIEWED',
        'This verification request has already been reviewed.'
      );
    }

    if (
      message.includes('rejection reason') ||
      message.includes('review status')
    ) {
      throw new ApiError(400, 'INVALID_REVIEW', 'The review details are invalid.');
    }

    throw new ApiError(
      500,
      'DB_ERROR',
      'Failed to review verification request. Please try again.'
    );
  }

  const request = Array.isArray(data) ? data[0] : data;

  if (!request) {
    throw new ApiError(500, 'DB_ERROR', 'The review result could not be confirmed.');
  }

  return request as VerificationRequest;
}
