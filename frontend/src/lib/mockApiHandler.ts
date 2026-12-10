import { getMockDb, SEED_CATEGORIES } from './mockStore';
import {
  ArtisanProfile,
  Profile,
  RequestStatus,
  Service,
  UserRole,
} from '@/types/database';

export interface MockApiResult {
  status: number;
  body:
    | { success: true; data: unknown; message: string }
    | { success: false; error: { code: string; message: string } };
}

function ok(data: unknown, message = 'OK', status = 200): MockApiResult {
  return { status, body: { success: true, data, message } };
}

function fail(status: number, code: string, message: string): MockApiResult {
  return { status, body: { success: false, error: { code, message } } };
}

interface ParsedUser {
  id: string;
  role: UserRole;
  email: string;
  first_name: string;
  last_name: string;
}

import { CapabilityId, deriveCapabilitiesFromProfile } from '@/types/capabilities';
import type {
  NegotiationStatus,
  NotificationItem,
  RequestFinalAgreement,
  RequestQuotation,
} from '@/types/marketplace';
import {
  AdPlacementType,
  AdvertisementRequest,
  BUSINESS_SUBSCRIPTION_PLANS,
  BusinessPlanId,
  BusinessProfile,
} from '@/types/opportunities';
import type { ServiceRequest } from '@/types/database';
import type { RequestNegotiationMeta } from './mockStore';

function formatNaira(amount: number): string {
  return `₦${Number(amount).toLocaleString('en-NG')}`;
}

function getOrInitRequestMeta(
  db: ReturnType<typeof getMockDb>,
  reqItem: ServiceRequest
): RequestNegotiationMeta {
  if (!db.requestMeta[reqItem.id]) {
    const suffix = reqItem.id.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '0001';
    let initialStatus: NegotiationStatus = 'awaiting_artisan_response';
    if (reqItem.status === 'cancelled') initialStatus = 'cancelled';
    else if (reqItem.status === 'rejected') initialStatus = 'rejected';
    else if (reqItem.status === 'accepted') initialStatus = 'awaiting_payment';
    else if (reqItem.status === 'in_progress' || reqItem.status === 'completed') {
      initialStatus = 'accepted';
    }
    db.requestMeta[reqItem.id] = {
      reference_number: `REQ-HNG-2026-${suffix}`,
      initial_budget_ngn: reqItem.estimated_price,
      negotiation_status: initialStatus,
      last_activity_at: reqItem.updated_at || reqItem.created_at,
      final_agreement: null,
    };
  }
  return db.requestMeta[reqItem.id];
}

function pushNegotiationNotification(
  db: ReturnType<typeof getMockDb>,
  input: Omit<NotificationItem, 'id' | 'created_at' | 'read'>
) {
  db.notifications.unshift({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    read: false,
    created_at: new Date().toISOString(),
    ...input,
  });
}

function buildPopulatedRequest(db: ReturnType<typeof getMockDb>, r: ServiceRequest) {
  const srv = r.service_id ? db.services.find((s) => s.id === r.service_id) : null;
  const art = db.artisanProfiles.find((a) => a.id === r.artisan_id);
  const artProf = art ? db.profiles.find((p) => p.user_id === art.user_id) : null;
  const custProf = db.profiles.find((p) => p.user_id === r.customer_id);
  const meta = getOrInitRequestMeta(db, r);
  const reqOffers = db.quotations
    .filter((q) => q.request_id === r.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const reqMessages = db.messages.filter((m) => m.request_id === r.id);
  const activeOffer = reqOffers.find((q) => q.status === 'pending') ?? reqOffers[0] ?? null;

  return {
    ...r,
    reference_number: meta.reference_number,
    initial_budget_ngn: meta.initial_budget_ngn,
    negotiation_status: meta.negotiation_status,
    last_activity_at: meta.last_activity_at,
    final_agreement: meta.final_agreement,
    current_offer: activeOffer,
    offers_count: reqOffers.length,
    messages_count: reqMessages.length,
    service: srv ? { id: srv.id, name: srv.name, pricing_type: srv.pricing_type } : null,
    artisan: art
      ? {
          id: art.id,
          business_name: art.business_name,
          verification_status: art.verification_status,
          average_rating: art.average_rating,
          user: artProf
            ? {
                first_name: artProf.first_name,
                last_name: artProf.last_name,
                avatar_url: artProf.avatar_url,
                phone: artProf.phone,
                city: artProf.city,
                state: artProf.state,
              }
            : null,
        }
      : undefined,
    customer: custProf
      ? {
          first_name: custProf.first_name,
          last_name: custProf.last_name,
          avatar_url: custProf.avatar_url,
          phone: custProf.phone,
        }
      : null,
  };
}

function computeBusinessQuotaState(
  business: BusinessProfile | null,
  advertisements: AdvertisementRequest[]
): {
  postsUsed: number;
  postLimit: number;
  isExpired: boolean;
  canPost: boolean;
  lockReason: string | null;
} {
  if (!business || !business.plan_id) {
    return {
      postsUsed: 0,
      postLimit: 0,
      isExpired: false,
      canPost: false,
      lockReason:
        'Select a paid business subscription plan, submit payment details, and await administrator approval before posting advertisements.',
    };
  }

  const periodStart = business.period_starts_at ?? '';
  const postsUsed = advertisements.filter(
    (a) =>
      a.business_id === business.id &&
      a.status !== 'rejected' &&
      (!periodStart || a.submitted_at >= periodStart)
  ).length;
  const postLimit = business.post_limit ?? 0;
  const isExpired = business.period_ends_at
    ? Date.now() > Date.parse(business.period_ends_at)
    : false;

  if (business.status === 'suspended') {
    return {
      postsUsed,
      postLimit,
      isExpired,
      canPost: false,
      lockReason: 'Your business account is currently suspended. Contact administrator support.',
    };
  }
  if (business.status === 'rejected') {
    return {
      postsUsed,
      postLimit,
      isExpired,
      canPost: false,
      lockReason:
        business.admin_notes ||
        'Your subscription request was rejected by an administrator. Update your payment details and re-submit.',
    };
  }
  if (business.payment_status !== 'confirmed' || business.status !== 'active') {
    return {
      postsUsed,
      postLimit,
      isExpired,
      canPost: false,
      lockReason:
        'Payment verification and administrator approval are required before your business can post advertisements.',
    };
  }
  if (isExpired) {
    return {
      postsUsed,
      postLimit,
      isExpired: true,
      canPost: false,
      lockReason:
        'Your current subscription period has ended. Renew or upgrade your plan to continue posting.',
    };
  }
  if (postsUsed >= postLimit) {
    return {
      postsUsed,
      postLimit,
      isExpired: false,
      canPost: false,
      lockReason: `You have used all ${postLimit} advertisement posts included in your current period. Upgrade to a higher visibility plan for a higher post limit.`,
    };
  }

  return {
    postsUsed,
    postLimit,
    isExpired: false,
    canPost: true,
    lockReason: null,
  };
}

function ensureArtisanProfile(
  userId: string,
  firstName: string,
  lastName: string
): ArtisanProfile {
  const db = getMockDb();
  let ap = db.artisanProfiles.find((a) => a.user_id === userId);
  if (!ap) {
    const now = new Date().toISOString();
    ap = {
      id: `art-${userId}`,
      user_id: userId,
      business_name: `${firstName} ${lastName}`.trim() || 'HandyNG Service Provider',
      bio: null,
      years_experience: null,
      verification_status: 'pending',
      verification_submitted_at: null,
      verified_at: null,
      service_radius: 15,
      average_rating: 0,
      total_reviews: 0,
      completed_jobs: 0,
      created_at: now,
      updated_at: now,
    };
    db.artisanProfiles.push(ap);
  }
  return ap;
}

export function resolveUserFromAuth(authHeader?: string | null): ParsedUser | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token.startsWith('mock-token:')) return null;

  const parts = token.split(':');
  const id = parts[1];
  if (!id) return null;

  const role = (parts[2] as UserRole) || 'customer';
  const email = parts[3] ? decodeURIComponent(parts[3]) : '';
  const first_name = parts[4] ? decodeURIComponent(parts[4]) : 'User';
  const last_name = parts[5] ? decodeURIComponent(parts[5]) : '';

  const db = getMockDb();
  const now = new Date().toISOString();

  // Ensure profile exists on the server instance if user registered in browser mock storage
  let prof = db.profiles.find((p) => p.user_id === id);
  if (!prof) {
    prof = {
      id: `prof-${id}`,
      user_id: id,
      first_name,
      last_name,
      phone: null,
      avatar_url: null,
      role,
      city: null,
      state: null,
      address: null,
      capabilities: role === 'artisan' ? ['find_services', 'offer_services'] : ['find_services'],
      created_at: now,
      updated_at: now,
    };
    db.profiles.push(prof);
  }

  if (role === 'artisan' || prof.capabilities?.includes('offer_services')) {
    ensureArtisanProfile(id, prof.first_name, prof.last_name);
  }

  return { id, role: prof.role, email, first_name: prof.first_name, last_name: prof.last_name };
}

export function handleMockApiRequest(
  method: string,
  pathWithQuery: string,
  authHeader?: string | null,
  rawBody?: unknown
): MockApiResult {
  const db = getMockDb();
  const [rawPath, queryStr = ''] = pathWithQuery.split('?');
  const path = rawPath.replace(/^\/api\/v1/, '') || '/';
  const params = new URLSearchParams(queryStr);
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const upperMethod = method.toUpperCase();

  // ── Health ───────────────────────────────────────────────────
  if (path === '/health' && upperMethod === 'GET') {
    return ok({ status: 'ok', mode: 'in-memory-mock' });
  }

  // ── Categories ───────────────────────────────────────────────
  if (path === '/categories' && upperMethod === 'GET') {
    const active = SEED_CATEGORIES.filter((c) => c.is_active).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    return ok(active);
  }

  if (path.startsWith('/categories/') && upperMethod === 'GET') {
    const slug = decodeURIComponent(path.slice('/categories/'.length));
    const cat = SEED_CATEGORIES.find((c) => c.slug === slug && c.is_active);
    if (!cat) return fail(404, 'NOT_FOUND', `Category "${slug}" not found`);
    return ok(cat);
  }

  // ── Auth ─────────────────────────────────────────────────────
  if (path === '/auth/me' && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const profile = db.profiles.find((p) => p.user_id === user.id) ?? null;
    return ok({ user, profile });
  }

  // ── Users ────────────────────────────────────────────────────
  if (path === '/users/me') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const profile = db.profiles.find((p) => p.user_id === user.id);
    if (!profile) return fail(404, 'NOT_FOUND', 'Profile not found');

    if (upperMethod === 'GET') return ok(profile);
    if (upperMethod === 'PATCH') {
      const updatable: Array<keyof Profile> = [
        'first_name',
        'last_name',
        'phone',
        'city',
        'state',
        'address',
      ];
      for (const key of updatable) {
        if (key in body) {
          (profile as unknown as Record<string, unknown>)[key] = body[key];
        }
      }
      profile.updated_at = new Date().toISOString();
      return ok(profile, 'Profile updated');
    }
  }

  // ── Account Capabilities & Unified Onboarding ────────────────
  if (path === '/users/me/capabilities' && upperMethod === 'POST') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const profile = db.profiles.find((p) => p.user_id === user.id);
    if (!profile) return fail(404, 'NOT_FOUND', 'Profile not found');

    const incoming = Array.isArray(body.capabilities)
      ? (body.capabilities as CapabilityId[])
      : [];
    const current = deriveCapabilitiesFromProfile(profile);
    const merged = Array.from(new Set<CapabilityId>(['find_services', ...current, ...incoming]));
    profile.capabilities = merged;
    profile.updated_at = new Date().toISOString();

    if (merged.includes('offer_services')) {
      ensureArtisanProfile(user.id, profile.first_name, profile.last_name);
    }

    return ok({ profile, capabilities: merged }, 'Capabilities activated');
  }

  if (path.startsWith('/users/me/capabilities/') && upperMethod === 'DELETE') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const profile = db.profiles.find((p) => p.user_id === user.id);
    if (!profile) return fail(404, 'NOT_FOUND', 'Profile not found');

    const capId = decodeURIComponent(path.slice('/users/me/capabilities/'.length)) as CapabilityId;
    if (capId === 'find_services') {
      return fail(400, 'BAD_REQUEST', 'Find Services is always enabled on every HandyNG account');
    }

    const current = deriveCapabilitiesFromProfile(profile);
    const next = current.filter((c) => c !== capId);
    if (!next.includes('find_services')) next.unshift('find_services');
    profile.capabilities = next;
    profile.updated_at = new Date().toISOString();

    return ok({ profile, capabilities: next }, 'Capability deactivated');
  }

  if (path === '/onboarding' && upperMethod === 'POST') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const profile = db.profiles.find((p) => p.user_id === user.id);
    if (!profile) return fail(404, 'NOT_FOUND', 'Profile not found');

    const personal = (body.personal && typeof body.personal === 'object'
      ? body.personal
      : {}) as Record<string, unknown>;
    if (typeof personal.first_name === 'string' && personal.first_name.trim()) {
      profile.first_name = personal.first_name.trim();
    }
    if (typeof personal.last_name === 'string' && personal.last_name.trim()) {
      profile.last_name = personal.last_name.trim();
    }
    if (typeof personal.phone === 'string') {
      profile.phone = personal.phone.trim() || null;
    }
    if (typeof personal.state === 'string') {
      profile.state = personal.state.trim() || null;
    }
    if (typeof personal.lga === 'string') {
      profile.lga = personal.lga.trim() || null;
    }
    if (typeof personal.city === 'string') {
      profile.city = personal.city.trim() || null;
    }
    if (typeof personal.address === 'string') {
      profile.address = personal.address.trim() || null;
    }

    const incomingCaps = Array.isArray(body.capabilities)
      ? (body.capabilities as CapabilityId[])
      : [];
    const currentCaps = deriveCapabilitiesFromProfile(profile);
    const mergedCaps = Array.from(
      new Set<CapabilityId>(['find_services', ...currentCaps, ...incomingCaps])
    );
    profile.capabilities = mergedCaps;
    profile.updated_at = new Date().toISOString();

    if (mergedCaps.includes('offer_services')) {
      const ap = ensureArtisanProfile(user.id, profile.first_name, profile.last_name);
      const setup = (body.setup && typeof body.setup === 'object'
        ? body.setup
        : {}) as Record<string, unknown>;
      const offerSetup = (setup.offer_services && typeof setup.offer_services === 'object'
        ? setup.offer_services
        : {}) as Record<string, unknown>;
      if (typeof offerSetup.business_name === 'string' && offerSetup.business_name.trim()) {
        ap.business_name = offerSetup.business_name.trim();
      }
      if (typeof offerSetup.bio === 'string' && offerSetup.bio.trim()) {
        ap.bio = offerSetup.bio.trim();
      }
      if (offerSetup.years_experience !== undefined && offerSetup.years_experience !== '') {
        const yrs = Number(offerSetup.years_experience);
        if (!Number.isNaN(yrs)) ap.years_experience = yrs;
      }
      ap.updated_at = new Date().toISOString();
    }

    return ok({ profile, capabilities: mergedCaps }, 'Onboarding profile and capabilities saved');
  }

  // ── Artisans ─────────────────────────────────────────────────
  if (path === '/artisans' && upperMethod === 'GET') {
    const search = (params.get('search') ?? '').trim().toLowerCase();
    const categorySlug = params.get('category') ?? '';
    const state = (params.get('state') ?? '').trim().toLowerCase();
    const city = (params.get('city') ?? '').trim().toLowerCase();
    const verifiedOnly = params.get('verified') === 'true';
    const minRating = params.get('min_rating') ? parseFloat(params.get('min_rating')!) : null;
    const page = Math.max(1, parseInt(params.get('page') ?? '1', 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(params.get('limit') ?? '20', 10) || 20));

    let list = [...db.artisanProfiles];

    if (verifiedOnly) {
      list = list.filter((a) => a.verification_status === 'verified');
    }
    if (minRating != null && !Number.isNaN(minRating)) {
      list = list.filter((a) => a.average_rating >= minRating);
    }
    if (categorySlug) {
      const cat = SEED_CATEGORIES.find((c) => c.slug === categorySlug);
      if (!cat) {
        return ok({ items: [], total: 0, page, limit, hasMore: false });
      }
      const artisanIds = new Set(
        db.services.filter((s) => s.category_id === cat.id && s.is_active).map((s) => s.artisan_id)
      );
      list = list.filter((a) => artisanIds.has(a.id));
    }
    if (state || city) {
      const matchingAreaArtisanIds = new Set(
        db.serviceAreas
          .filter((area) => {
            const matchState = !state || area.state.toLowerCase().includes(state);
            const matchCity = !city || area.city.toLowerCase().includes(city);
            return matchState && matchCity;
          })
          .map((a) => a.artisan_id)
      );
      list = list.filter((a) => {
        if (matchingAreaArtisanIds.has(a.id)) return true;
        const prof = db.profiles.find((p) => p.user_id === a.user_id);
        const profState = !state || (prof?.state ?? '').toLowerCase().includes(state);
        const profCity = !city || (prof?.city ?? '').toLowerCase().includes(city);
        return profState && profCity;
      });
    }

    let items = list
      .sort((a, b) => b.average_rating - a.average_rating)
      .map((a) => {
        const prof = db.profiles.find((p) => p.user_id === a.user_id) ?? null;
        return {
          ...a,
          profiles: prof
            ? {
                first_name: prof.first_name,
                last_name: prof.last_name,
                avatar_url: prof.avatar_url,
                city: prof.city,
                state: prof.state,
              }
            : null,
        };
      });

    if (search) {
      items = items.filter((a) => {
        const fullName =
          `${a.profiles?.first_name ?? ''} ${a.profiles?.last_name ?? ''}`.toLowerCase();
        const biz = (a.business_name ?? '').toLowerCase();
        const bio = (a.bio ?? '').toLowerCase();
        const srvMatch = db.services.some(
          (s) =>
            s.artisan_id === a.id &&
            s.is_active &&
            (s.name.toLowerCase().includes(search) ||
              (s.description ?? '').toLowerCase().includes(search))
        );
        return fullName.includes(search) || biz.includes(search) || bio.includes(search) || srvMatch;
      });
    }

    const total = items.length;
    const from = (page - 1) * limit;
    const paged = items.slice(from, from + limit);
    return ok({ items: paged, total, page, limit, hasMore: page * limit < total });
  }

  if (path === '/artisans/me') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const ap = db.artisanProfiles.find((a) => a.user_id === user.id);
    if (!ap) return fail(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');

    if (upperMethod === 'GET') return ok(ap);
    if (upperMethod === 'PATCH') {
      const fields: Array<keyof ArtisanProfile> = [
        'business_name',
        'bio',
        'years_experience',
        'service_radius',
      ];
      for (const f of fields) {
        if (f in body) {
          (ap as unknown as Record<string, unknown>)[f] = body[f];
        }
      }
      ap.updated_at = new Date().toISOString();
      return ok(ap, 'Artisan profile updated');
    }
  }

  if (path === '/artisans/me/areas') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const ap = db.artisanProfiles.find((a) => a.user_id === user.id);
    if (!ap) return fail(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');

    if (upperMethod === 'GET') {
      return ok(db.serviceAreas.filter((a) => a.artisan_id === ap.id));
    }
    if (upperMethod === 'POST') {
      const now = new Date().toISOString();
      const area = {
        id: `area-${Date.now()}`,
        artisan_id: ap.id,
        city: String(body.city ?? ''),
        state: String(body.state ?? ''),
        area: body.area ? String(body.area) : null,
        latitude: typeof body.latitude === 'number' ? body.latitude : null,
        longitude: typeof body.longitude === 'number' ? body.longitude : null,
        radius_km: typeof body.radius_km === 'number' ? body.radius_km : null,
        created_at: now,
        updated_at: now,
      };
      db.serviceAreas.push(area);
      return ok(area, 'Service area added', 201);
    }
  }

  if (path.startsWith('/artisans/me/areas/') && upperMethod === 'DELETE') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const ap = db.artisanProfiles.find((a) => a.user_id === user.id);
    if (!ap) return fail(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');
    const areaId = path.slice('/artisans/me/areas/'.length);
    db.serviceAreas = db.serviceAreas.filter((a) => !(a.id === areaId && a.artisan_id === ap.id));
    return ok(null, 'Service area removed');
  }

  if (path.startsWith('/artisans/') && upperMethod === 'GET') {
    const id = decodeURIComponent(path.slice('/artisans/'.length));
    const artisan = db.artisanProfiles.find((a) => a.id === id);
    if (!artisan) return fail(404, 'NOT_FOUND', 'Artisan not found');
    const prof = db.profiles.find((p) => p.user_id === artisan.user_id);
    const services = db.services
      .filter((s) => s.artisan_id === artisan.id && s.is_active)
      .map((s) => {
        const cat = SEED_CATEGORIES.find((c) => c.id === s.category_id);
        return {
          id: s.id,
          name: s.name,
          description: s.description,
          pricing_type: s.pricing_type,
          price_from: s.price_from,
          price_to: s.price_to,
          is_active: s.is_active,
          service_categories: cat
            ? { name: cat.name, slug: cat.slug, icon: cat.icon }
            : null,
        };
      });
    const service_areas = db.serviceAreas.filter((a) => a.artisan_id === artisan.id);
    const portfolio = db.portfolio
      .filter((p) => p.artisan_id === artisan.id)
      .map(({ id: pid, title, description, image_url }) => ({
        id: pid,
        title,
        description,
        image_url,
      }));
    const reviews = db.reviews
      .filter((r) => r.artisan_id === artisan.id)
      .slice(0, 10)
      .map(({ id: rid, rating, comment, created_at }) => ({
        id: rid,
        rating,
        comment,
        created_at,
      }));

    return ok({
      artisan,
      profile: {
        first_name: prof?.first_name ?? '',
        last_name: prof?.last_name ?? '',
        avatar_url: prof?.avatar_url ?? null,
        city: prof?.city ?? null,
        state: prof?.state ?? null,
        phone: prof?.phone ?? null,
      },
      services,
      service_areas,
      portfolio,
      reviews,
    });
  }

  // ── Services ─────────────────────────────────────────────────
  if (path === '/services' && upperMethod === 'GET') {
    const artisanId = params.get('artisan_id');
    const categorySlug = params.get('category_slug');

    let list = db.services.filter((s) => s.is_active);
    if (artisanId) {
      list = list.filter((s) => s.artisan_id === artisanId);
    }
    if (categorySlug) {
      const cat = SEED_CATEGORIES.find((c) => c.slug === categorySlug);
      list = cat ? list.filter((s) => s.category_id === cat.id) : [];
    }

    const enriched = list.map((s) => {
      const ap = db.artisanProfiles.find((a) => a.id === s.artisan_id) ?? null;
      return {
        ...s,
        artisan_profiles: ap
          ? {
              id: ap.id,
              business_name: ap.business_name,
              average_rating: ap.average_rating,
              total_reviews: ap.total_reviews,
              verification_status: ap.verification_status,
              service_radius: ap.service_radius,
            }
          : null,
      };
    });
    return ok(enriched);
  }

  if (path === '/services/me' && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const prof = db.profiles.find((p) => p.user_id === user.id);
    const ap =
      db.artisanProfiles.find((a) => a.user_id === user.id) ??
      (prof?.capabilities?.includes('offer_services')
        ? ensureArtisanProfile(user.id, prof.first_name, prof.last_name)
        : null);
    if (!ap) return fail(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');
    const enriched = db.services
      .filter((s) => s.artisan_id === ap.id)
      .map((s) => {
        const cat = SEED_CATEGORIES.find((c) => c.id === s.category_id);
        return {
          ...s,
          service_categories: cat ? { name: cat.name, icon: cat.icon } : null,
        };
      });
    return ok(enriched);
  }

  if (path === '/services' && upperMethod === 'POST') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const prof = db.profiles.find((p) => p.user_id === user.id);
    const ap =
      db.artisanProfiles.find((a) => a.user_id === user.id) ??
      (prof?.capabilities?.includes('offer_services')
        ? ensureArtisanProfile(user.id, prof.first_name, prof.last_name)
        : null);
    if (!ap) return fail(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');

    const now = new Date().toISOString();
    const created: Service = {
      id: `srv-${Date.now()}`,
      artisan_id: ap.id,
      category_id: String(body.category_id ?? ''),
      name: String(body.name ?? ''),
      description: body.description ? String(body.description) : null,
      price_from: typeof body.price_from === 'number' ? body.price_from : null,
      price_to: typeof body.price_to === 'number' ? body.price_to : null,
      pricing_type: (body.pricing_type as Service['pricing_type']) ?? 'negotiable',
      is_active: body.is_active !== false,
      created_at: now,
      updated_at: now,
    };
    db.services.push(created);
    const cat = SEED_CATEGORIES.find((c) => c.id === created.category_id);
    return ok(
      {
        ...created,
        service_categories: cat ? { name: cat.name, icon: cat.icon } : null,
      },
      'Service created',
      201
    );
  }

  if (path.startsWith('/services/') && (upperMethod === 'PATCH' || upperMethod === 'DELETE')) {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const ap = db.artisanProfiles.find((a) => a.user_id === user.id);
    if (!ap) return fail(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');
    const id = path.slice('/services/'.length);

    if (upperMethod === 'DELETE') {
      db.services = db.services.filter((s) => !(s.id === id && s.artisan_id === ap.id));
      return ok(null, 'Service deleted');
    }

    const existing = db.services.find((s) => s.id === id && s.artisan_id === ap.id);
    if (!existing) return fail(404, 'NOT_FOUND', 'Service not found');
    Object.assign(existing, body, { updated_at: new Date().toISOString() });
    const cat = SEED_CATEGORIES.find((c) => c.id === existing.category_id);
    return ok(
      {
        ...existing,
        service_categories: cat ? { name: cat.name, icon: cat.icon } : null,
      },
      'Service updated'
    );
  }

  // ── Service Requests ─────────────────────────────────────────
  if (path === '/requests') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');

    if (upperMethod === 'GET') {
      const statusFilter = params.get('status') as RequestStatus | null;
      const scope = params.get('scope');
      const myArtisan = db.artisanProfiles.find((a) => a.user_id === user.id);

      let list = db.requests.filter((r) => {
        if (scope === 'customer') return r.customer_id === user.id;
        if (scope === 'provider') return myArtisan ? r.artisan_id === myArtisan.id : false;
        return user.role === 'artisan' && myArtisan
          ? r.artisan_id === myArtisan.id
          : r.customer_id === user.id;
      });

      if (statusFilter) {
        list = list.filter((r) => r.status === statusFilter);
      }

      const populated = list
        .map((r) => buildPopulatedRequest(db, r))
        .sort((a, b) => b.last_activity_at.localeCompare(a.last_activity_at));

      return ok(populated);
    }

    if (upperMethod === 'POST') {
      const now = new Date().toISOString();
      const id = `req-${Date.now()}`;
      const refNum = `REQ-HNG-2026-${String(Math.floor(100 + Math.random() * 900))}`;
      const initialBudget =
        typeof body.estimated_price === 'number' && body.estimated_price > 0
          ? body.estimated_price
          : null;

      const created: ServiceRequest = {
        id,
        customer_id: user.id,
        artisan_id: String(body.artisan_id ?? ''),
        service_id: body.service_id ? String(body.service_id) : null,
        title: String(body.title ?? ''),
        description: String(body.description ?? ''),
        location: String(body.location ?? ''),
        preferred_date: body.preferred_date ? String(body.preferred_date) : null,
        preferred_time: body.preferred_time ? String(body.preferred_time) : null,
        status: 'pending' as RequestStatus,
        estimated_price: initialBudget,
        created_at: now,
        updated_at: now,
      };
      db.requests.unshift(created);
      db.requestMeta[id] = {
        reference_number: refNum,
        initial_budget_ngn: initialBudget,
        negotiation_status: 'awaiting_artisan_response',
        last_activity_at: now,
        final_agreement: null,
      };

      const customerDisplay = `${user.first_name} ${user.last_name}`.trim() || 'A customer';
      pushNegotiationNotification(db, {
        scope: 'provider',
        title: `New service request (${refNum})`,
        description: `${customerDisplay} requested "${created.title}"${initialBudget ? ` with budget ${formatNaira(initialBudget)}` : ''}.`,
        category: 'request',
        href: `/artisan/requests?request_id=${id}`,
        is_demonstration: false,
      });

      return ok(buildPopulatedRequest(db, created), 'Service request created', 201);
    }
  }

  // ── Full Negotiation Thread (Unified Request + Offers + Messages + Agreement) ──
  if (path.startsWith('/requests/') && path.endsWith('/negotiation') && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const reqId = path.slice('/requests/'.length, -'/negotiation'.length);
    const reqItem = db.requests.find((r) => r.id === reqId);
    if (!reqItem) return fail(404, 'NOT_FOUND', 'Request not found');

    const meta = getOrInitRequestMeta(db, reqItem);
    const offers = db.quotations
      .filter((q) => q.request_id === reqId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    const messages = db.messages
      .filter((m) => m.request_id === reqId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));

    return ok({
      request: buildPopulatedRequest(db, reqItem),
      offers,
      messages,
      final_agreement: meta.final_agreement,
    });
  }

  // ── Request Quotations & Counteroffers ───────────────────────
  if (path.startsWith('/requests/') && path.endsWith('/quotations')) {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const reqId = path.slice('/requests/'.length, -'/quotations'.length);
    const reqItem = db.requests.find((r) => r.id === reqId);
    if (!reqItem) return fail(404, 'NOT_FOUND', 'Request not found');

    if (upperMethod === 'GET') {
      const list = db.quotations
        .filter((q) => q.request_id === reqId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
      return ok(list);
    }

    if (upperMethod === 'POST') {
      const meta = getOrInitRequestMeta(db, reqItem);
      if (reqItem.status === 'cancelled' || reqItem.status === 'rejected') {
        return fail(400, 'BAD_REQUEST', 'Cannot submit offers on a cancelled or declined request');
      }
      if (meta.final_agreement?.locked && !body.reopen_agreement) {
        return fail(
          409,
          'AGREEMENT_LOCKED',
          'Final price is already mutually agreed and locked. Both parties must confirm any new agreement.'
        );
      }

      const art = db.artisanProfiles.find((a) => a.id === reqItem.artisan_id);
      const isProvider = art?.user_id === user.id;
      const offerType: 'quotation' | 'counteroffer' =
        body.offer_type === 'counteroffer' || !isProvider ? 'counteroffer' : 'quotation';
      const authorRole: 'customer' | 'provider' = isProvider ? 'provider' : 'customer';

      const labour = Math.max(0, Number(body.labour_cost_ngn ?? 0) || 0);
      const material = Math.max(0, Number(body.material_cost_ngn ?? 0) || 0);
      const transport = Math.max(0, Number(body.transport_cost_ngn ?? 0) || 0);
      const other = Math.max(0, Number(body.other_charges_ngn ?? 0) || 0);
      const computedSum = labour + material + transport + other;
      const amount = Number(body.amount_ngn ?? computedSum ?? 0);

      if (!amount || amount <= 0 || Number.isNaN(amount)) {
        return fail(400, 'BAD_REQUEST', 'Offer amount must be greater than zero');
      }

      const now = new Date().toISOString();

      // Enforce only ONE active pending offer at a time while preserving immutable history
      db.quotations.forEach((existing) => {
        if (existing.request_id === reqId && existing.status === 'pending') {
          existing.status = 'superseded';
          existing.responded_at = now;
          existing.response_note = `Superseded by ${authorRole === 'provider' ? 'artisan' : 'customer'} ${offerType} (${formatNaira(amount)}).`;
          existing.updated_at = now;
        }
      });

      const authorDisplay = isProvider
        ? art?.business_name || `${user.first_name} ${user.last_name}`.trim()
        : `${user.first_name} ${user.last_name}`.trim();

      const created: RequestQuotation = {
        id: `qt-${Date.now()}`,
        request_id: reqId,
        artisan_id: reqItem.artisan_id,
        offer_type: offerType,
        author_role: authorRole,
        author_name: authorDisplay,
        labour_cost_ngn: labour,
        material_cost_ngn: material,
        transport_cost_ngn: transport,
        other_charges_ngn: other,
        amount_ngn: amount,
        materials_included: material > 0 ? true : Boolean(body.materials_included),
        estimated_duration: String(body.estimated_duration ?? 'Same day'),
        breakdown: String(
          body.breakdown ??
            (offerType === 'counteroffer'
              ? `Counteroffer of ${formatNaira(amount)}`
              : 'Itemized labour and scope')
        ),
        notes: body.notes ? String(body.notes) : null,
        terms_notes: body.terms_notes ? String(body.terms_notes) : null,
        response_note: null,
        responded_at: null,
        agreed_by_customer: authorRole === 'customer',
        agreed_by_artisan: authorRole === 'provider',
        status: 'pending',
        created_at: now,
        updated_at: now,
      };

      db.quotations.unshift(created);
      reqItem.estimated_price = amount;
      reqItem.updated_at = now;
      meta.last_activity_at = now;

      if (offerType === 'quotation') {
        meta.negotiation_status = 'quotation_received';
        pushNegotiationNotification(db, {
          scope: 'account',
          title: `New quotation received — ${formatNaira(amount)}`,
          description: `${authorDisplay} sent a formal quotation on "${reqItem.title}" (${meta.reference_number}).`,
          category: 'quotation',
          href: `/dashboard/requests?request_id=${reqId}`,
          is_demonstration: false,
        });
      } else if (authorRole === 'customer') {
        meta.negotiation_status = 'counteroffer_sent';
        pushNegotiationNotification(db, {
          scope: 'provider',
          title: `New counteroffer received — ${formatNaira(amount)}`,
          description: `${authorDisplay} sent a counteroffer on "${reqItem.title}" (${meta.reference_number}).`,
          category: 'quotation',
          href: `/artisan/requests?request_id=${reqId}`,
          is_demonstration: false,
        });
      } else {
        meta.negotiation_status = 'counteroffer_received';
        pushNegotiationNotification(db, {
          scope: 'account',
          title: `Artisan counteroffer received — ${formatNaira(amount)}`,
          description: `${authorDisplay} proposed ${formatNaira(amount)} on "${reqItem.title}" (${meta.reference_number}).`,
          category: 'quotation',
          href: `/dashboard/requests?request_id=${reqId}`,
          is_demonstration: false,
        });
      }

      return ok(
        created,
        offerType === 'quotation'
          ? `Quotation (${formatNaira(amount)}) sent to customer.`
          : `Counteroffer (${formatNaira(amount)}) submitted.`,
        201
      );
    }
  }

  if (path.startsWith('/quotations/') && upperMethod === 'PATCH') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const qId = path.slice('/quotations/'.length);
    const quote = db.quotations.find((q) => q.id === qId);
    if (!quote) return fail(404, 'NOT_FOUND', 'Quotation or counteroffer not found');

    const reqItem = db.requests.find((r) => r.id === quote.request_id);
    if (!reqItem) return fail(404, 'NOT_FOUND', 'Service request not found');
    const meta = getOrInitRequestMeta(db, reqItem);
    const art = db.artisanProfiles.find((a) => a.id === reqItem.artisan_id);
    const isProvider = art?.user_id === user.id;
    const actorRole: 'customer' | 'provider' = isProvider ? 'provider' : 'customer';

    const rawAction = String(body.status ?? '');
    const responseNote = typeof body.response_note === 'string' && body.response_note.trim()
      ? body.response_note.trim()
      : null;
    const now = new Date().toISOString();

    if (rawAction === 'confirm_final') {
      if (quote.status !== 'accepted') {
        return fail(400, 'BAD_REQUEST', 'This offer must be accepted before final confirmation');
      }
      quote.agreed_by_customer = true;
      quote.agreed_by_artisan = true;
      quote.updated_at = now;

      const agreement: RequestFinalAgreement = {
        request_id: reqItem.id,
        quotation_id: quote.id,
        agreed_amount_ngn: quote.amount_ngn,
        labour_cost_ngn: quote.labour_cost_ngn ?? quote.amount_ngn,
        material_cost_ngn: quote.material_cost_ngn ?? 0,
        transport_cost_ngn: quote.transport_cost_ngn ?? 0,
        other_charges_ngn: quote.other_charges_ngn ?? 0,
        work_description: quote.breakdown,
        estimated_duration: quote.estimated_duration,
        terms_notes: quote.terms_notes ?? quote.notes ?? null,
        agreed_by_customer: true,
        agreed_by_artisan: true,
        locked: true,
        agreed_at: now,
        payment_handoff_status: 'ready_for_payment',
      };
      meta.final_agreement = agreement;
      meta.negotiation_status = 'awaiting_payment';
      meta.last_activity_at = now;
      reqItem.estimated_price = quote.amount_ngn;
      if (reqItem.status === 'pending') reqItem.status = 'accepted';
      reqItem.updated_at = now;

      pushNegotiationNotification(db, {
        scope: 'provider',
        title: `Final price agreed — ${formatNaira(quote.amount_ngn)}`,
        description: `Customer confirmed the final agreement for "${reqItem.title}" (${meta.reference_number}).`,
        category: 'quotation',
        href: `/artisan/requests?request_id=${reqItem.id}`,
        is_demonstration: false,
      });
      pushNegotiationNotification(db, {
        scope: 'account',
        title: `Ready for Payment — ${formatNaira(quote.amount_ngn)}`,
        description: `Final agreement locked for "${reqItem.title}" (${meta.reference_number}). Proceed to payment when ready.`,
        category: 'payment',
        href: `/dashboard/requests?request_id=${reqItem.id}`,
        is_demonstration: false,
      });

      return ok(
        { quotation: quote, final_agreement: agreement },
        `Final price (${formatNaira(quote.amount_ngn)}) confirmed and locked. Ready for payment.`
      );
    }

    if (quote.status !== 'pending') {
      return fail(409, 'OFFER_CLOSED', 'Only the active pending offer can be accepted or rejected');
    }

    if (quote.author_role && quote.author_role === actorRole) {
      return fail(403, 'FORBIDDEN', 'You cannot accept or reject your own offer');
    }

    if (rawAction === 'declined' || rawAction === 'rejected') {
      quote.status = 'rejected';
      quote.response_note =
        responseNote ??
        `Rejected by ${actorRole === 'provider' ? 'artisan' : 'customer'}.`;
      quote.responded_at = now;
      quote.updated_at = now;
      meta.negotiation_status = 'rejected';
      meta.last_activity_at = now;
      reqItem.updated_at = now;

      pushNegotiationNotification(db, {
        scope: actorRole === 'provider' ? 'account' : 'provider',
        title: `${quote.offer_type === 'counteroffer' ? 'Counteroffer' : 'Quotation'} rejected (${formatNaira(quote.amount_ngn)})`,
        description: `${actorRole === 'provider' ? 'Artisan' : 'Customer'} declined the ${formatNaira(quote.amount_ngn)} offer on "${reqItem.title}" (${meta.reference_number}).`,
        category: 'quotation',
        href: `${actorRole === 'provider' ? '/dashboard/requests' : '/artisan/requests'}?request_id=${reqItem.id}`,
        is_demonstration: false,
      });

      return ok(
        { quotation: quote, final_agreement: meta.final_agreement },
        `${quote.offer_type === 'counteroffer' ? 'Counteroffer' : 'Quotation'} rejected.`
      );
    }

    if (rawAction === 'accepted') {
      quote.status = 'accepted';
      quote.responded_at = now;
      quote.updated_at = now;

      if (quote.offer_type === 'counteroffer' && actorRole === 'provider') {
        // Explicit two-step mutual confirmation: artisan accepts customer's counteroffer -> awaiting customer's final confirmation
        quote.agreed_by_artisan = true;
        quote.agreed_by_customer = false;
        quote.response_note =
          responseNote ??
          `Artisan accepted customer's ${formatNaira(quote.amount_ngn)} counteroffer — awaiting customer's final confirmation.`;

        const pendingAgreement: RequestFinalAgreement = {
          request_id: reqItem.id,
          quotation_id: quote.id,
          agreed_amount_ngn: quote.amount_ngn,
          labour_cost_ngn: quote.labour_cost_ngn ?? quote.amount_ngn,
          material_cost_ngn: quote.material_cost_ngn ?? 0,
          transport_cost_ngn: quote.transport_cost_ngn ?? 0,
          other_charges_ngn: quote.other_charges_ngn ?? 0,
          work_description: quote.breakdown,
          estimated_duration: quote.estimated_duration,
          terms_notes: quote.terms_notes ?? quote.notes ?? null,
          agreed_by_customer: false,
          agreed_by_artisan: true,
          locked: false,
          agreed_at: null,
          payment_handoff_status: 'pending_confirmation',
        };

        meta.final_agreement = pendingAgreement;
        meta.negotiation_status = 'awaiting_customer_response';
        meta.last_activity_at = now;
        reqItem.estimated_price = quote.amount_ngn;
        reqItem.updated_at = now;

        pushNegotiationNotification(db, {
          scope: 'account',
          title: `Counteroffer accepted — confirm ${formatNaira(quote.amount_ngn)}`,
          description: `Artisan accepted your ${formatNaira(quote.amount_ngn)} counteroffer on "${reqItem.title}" (${meta.reference_number}). Confirm final agreement to lock price.`,
          category: 'quotation',
          href: `/dashboard/requests?request_id=${reqItem.id}`,
          is_demonstration: false,
        });

        return ok(
          { quotation: quote, final_agreement: pendingAgreement },
          `Counteroffer accepted (${formatNaira(quote.amount_ngn)}) — awaiting customer's final confirmation.`
        );
      }

      // Customer accepted artisan's quotation or artisan counteroffer -> mutual agreement complete & locked
      quote.agreed_by_customer = true;
      quote.agreed_by_artisan = true;
      quote.response_note =
        responseNote ?? `Accepted and mutually confirmed at ${formatNaira(quote.amount_ngn)}.`;

      const lockedAgreement: RequestFinalAgreement = {
        request_id: reqItem.id,
        quotation_id: quote.id,
        agreed_amount_ngn: quote.amount_ngn,
        labour_cost_ngn: quote.labour_cost_ngn ?? quote.amount_ngn,
        material_cost_ngn: quote.material_cost_ngn ?? 0,
        transport_cost_ngn: quote.transport_cost_ngn ?? 0,
        other_charges_ngn: quote.other_charges_ngn ?? 0,
        work_description: quote.breakdown,
        estimated_duration: quote.estimated_duration,
        terms_notes: quote.terms_notes ?? quote.notes ?? null,
        agreed_by_customer: true,
        agreed_by_artisan: true,
        locked: true,
        agreed_at: now,
        payment_handoff_status: 'ready_for_payment',
      };

      meta.final_agreement = lockedAgreement;
      meta.negotiation_status = 'awaiting_payment';
      meta.last_activity_at = now;
      reqItem.estimated_price = quote.amount_ngn;
      if (reqItem.status === 'pending') {
        reqItem.status = 'accepted';
      }
      reqItem.updated_at = now;

      pushNegotiationNotification(db, {
        scope: 'provider',
        title: `Final price agreed — ${formatNaira(quote.amount_ngn)}`,
        description: `Customer accepted ${formatNaira(quote.amount_ngn)} for "${reqItem.title}" (${meta.reference_number}). Ready for payment.`,
        category: 'quotation',
        href: `/artisan/requests?request_id=${reqItem.id}`,
        is_demonstration: false,
      });
      pushNegotiationNotification(db, {
        scope: 'account',
        title: `Quotation accepted — Ready for Payment`,
        description: `Final agreement of ${formatNaira(quote.amount_ngn)} locked for "${reqItem.title}" (${meta.reference_number}).`,
        category: 'payment',
        href: `/dashboard/requests?request_id=${reqItem.id}`,
        is_demonstration: false,
      });

      return ok(
        { quotation: quote, final_agreement: lockedAgreement },
        `Quotation accepted (${formatNaira(quote.amount_ngn)}). Ready for payment.`
      );
    }

    return fail(400, 'BAD_REQUEST', 'Unsupported quotation action');
  }

  if (path.startsWith('/requests/') && path.endsWith('/messages')) {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const reqId = path.slice('/requests/'.length, -'/messages'.length);
    const reqItem = db.requests.find((r) => r.id === reqId);
    if (!reqItem) return fail(404, 'NOT_FOUND', 'Request not found');

    if (upperMethod === 'GET') {
      const msgs = db.messages
        .filter((m) => m.request_id === reqId)
        .sort((a, b) => a.created_at.localeCompare(b.created_at));
      return ok(msgs);
    }

    if (upperMethod === 'POST') {
      const text = typeof body.body === 'string' ? body.body.trim() : '';
      if (!text) return fail(400, 'BAD_REQUEST', 'Message text is required');
      const art = db.artisanProfiles.find((a) => a.id === reqItem.artisan_id);
      const isProvider = art?.user_id === user.id;
      const now = new Date().toISOString();
      const senderName = isProvider
        ? art?.business_name || `${user.first_name} ${user.last_name}`.trim()
        : `${user.first_name} ${user.last_name}`.trim();

      const created = {
        id: `msg-${Date.now()}`,
        request_id: reqId,
        sender_id: user.id,
        sender_role: (isProvider ? 'provider' : 'customer') as 'customer' | 'provider',
        sender_name: senderName,
        body: text,
        created_at: now,
      };
      db.messages.push(created);

      const meta = getOrInitRequestMeta(db, reqItem);
      meta.last_activity_at = now;
      reqItem.updated_at = now;

      pushNegotiationNotification(db, {
        scope: isProvider ? 'account' : 'provider',
        title: isProvider
          ? `New message from ${senderName}`
          : `New customer message from ${senderName}`,
        description: `${meta.reference_number}: "${text.slice(0, 90)}${text.length > 90 ? '…' : ''}"`,
        category: 'request',
        href: `${isProvider ? '/dashboard/requests' : '/artisan/requests'}?request_id=${reqId}`,
        is_demonstration: false,
      });

      return ok(created, 'Message sent', 201);
    }
  }

  if (path.startsWith('/requests/')) {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const id = path.slice('/requests/'.length);
    const reqItem = db.requests.find((r) => r.id === id);
    if (!reqItem) return fail(404, 'NOT_FOUND', 'Request not found');

    if (upperMethod === 'GET') return ok(buildPopulatedRequest(db, reqItem));
    if (upperMethod === 'PATCH') {
      const meta = getOrInitRequestMeta(db, reqItem);
      const now = new Date().toISOString();
      if (body.status) {
        reqItem.status = body.status as RequestStatus;
        if (body.status === 'cancelled') {
          meta.negotiation_status = 'cancelled';
          pushNegotiationNotification(db, {
            scope: 'provider',
            title: `Request cancelled (${meta.reference_number})`,
            description: `Customer cancelled "${reqItem.title}".`,
            category: 'request',
            href: `/artisan/requests?request_id=${id}`,
            is_demonstration: false,
          });
        } else if (body.status === 'rejected') {
          meta.negotiation_status = 'rejected';
          pushNegotiationNotification(db, {
            scope: 'account',
            title: `Request declined (${meta.reference_number})`,
            description: `The service provider declined "${reqItem.title}".`,
            category: 'request',
            href: `/dashboard/requests?request_id=${id}`,
            is_demonstration: false,
          });
        } else if (body.status === 'accepted' && !meta.final_agreement?.locked) {
          meta.negotiation_status = 'accepted';
        }
      }
      if ('estimated_price' in body) {
        reqItem.estimated_price =
          typeof body.estimated_price === 'number' ? body.estimated_price : null;
      }
      reqItem.updated_at = now;
      meta.last_activity_at = now;
      return ok(buildPopulatedRequest(db, reqItem), 'Request updated');
    }
  }

  // ── Reviews ──────────────────────────────────────────────────
  if (path === '/reviews') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');

    if (upperMethod === 'GET') {
      const requestId = params.get('request_id');
      if (requestId) {
        const rev = db.reviews.find((r) => r.service_request_id === requestId) ?? null;
        return ok(rev);
      }

      const artisanId = params.get('artisan_id');
      const my = params.get('my');

      let list = [...db.reviews];
      if (artisanId) list = list.filter((r) => r.artisan_id === artisanId);
      if (my) list = list.filter((r) => r.customer_id === user.id);

      const populated = list.map((r) => {
        const cust = db.profiles.find((p) => p.user_id === r.customer_id);
        const sreq = db.requests.find((q) => q.id === r.service_request_id);
        return {
          ...r,
          customer: cust
            ? {
                first_name: cust.first_name,
                last_name: cust.last_name,
                avatar_url: cust.avatar_url,
              }
            : null,
          service_request: sreq ? { title: sreq.title } : null,
        };
      });
      return ok(populated);
    }

    if (upperMethod === 'POST') {
      const reqId = String(body.service_request_id ?? '');
      const sreq = db.requests.find((r) => r.id === reqId);
      if (!sreq) return fail(404, 'NOT_FOUND', 'Service request not found');
      const now = new Date().toISOString();
      const created = {
        id: `rev-${Date.now()}`,
        customer_id: user.id,
        artisan_id: sreq.artisan_id,
        service_request_id: reqId,
        rating: Number(body.rating ?? 5),
        comment: body.comment ? String(body.comment) : null,
        created_at: now,
        updated_at: now,
      };
      db.reviews.unshift(created);
      return ok(created, 'Review submitted', 201);
    }
  }

  // ── Verification (Artisan) ───────────────────────────────────
  if (path === '/verification/status' && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const ap = db.artisanProfiles.find((a) => a.user_id === user.id);
    if (!ap) return fail(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');
    const latest = db.verificationRequests.find((v) => v.artisan_id === ap.id) ?? null;
    return ok({
      verification_status: ap.verification_status,
      verification_submitted_at: ap.verification_submitted_at,
      latest_request: latest,
    });
  }

  // ── Verification (Admin) ─────────────────────────────────────
  if (path === '/admin/verification' && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    if (user.role !== 'admin') return fail(403, 'FORBIDDEN', 'Admin access required');
    const status = params.get('status');
    let list = [...db.verificationRequests];
    if (status) list = list.filter((v) => v.status === status);
    const enriched = list.map((v) => {
      const art = db.artisanProfiles.find((a) => a.id === v.artisan_id);
      const artProf = art ? db.profiles.find((p) => p.user_id === art.user_id) : null;
      return {
        ...v,
        signed_url: v.document_url,
        artisan: art
          ? {
              id: art.id,
              business_name: art.business_name,
              user_id: art.user_id,
              bio: art.bio,
              years_experience: art.years_experience,
              services: db.services
                .filter((s) => s.artisan_id === art.id && s.is_active)
                .map((s) => ({ id: s.id, name: s.name, description: s.description })),
              service_areas: db.serviceAreas
                .filter((a) => a.artisan_id === art.id)
                .map((a) => ({ city: a.city, state: a.state, area: a.area })),
              portfolio: db.portfolio
                .filter((p) => p.artisan_id === art.id)
                .map((p) => ({ id: p.id, title: p.title, image_url: p.image_url })),
              user: artProf
                ? { first_name: artProf.first_name, last_name: artProf.last_name }
                : null,
            }
          : null,
      };
    });
    return ok(enriched);
  }

  if (path.startsWith('/admin/verification/')) {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    if (user.role !== 'admin') return fail(403, 'FORBIDDEN', 'Admin access required');
    const id = path.slice('/admin/verification/'.length);
    const vr = db.verificationRequests.find((v) => v.id === id);
    if (!vr) return fail(404, 'NOT_FOUND', 'Verification request not found');

    if (upperMethod === 'GET') {
      const art = db.artisanProfiles.find((a) => a.id === vr.artisan_id);
      const artProf = art ? db.profiles.find((p) => p.user_id === art.user_id) : null;
      return ok({
        ...vr,
        signed_url: vr.document_url,
        artisan: art
          ? {
              id: art.id,
              business_name: art.business_name,
              user_id: art.user_id,
              bio: art.bio,
              years_experience: art.years_experience,
              services: db.services
                .filter((s) => s.artisan_id === art.id && s.is_active)
                .map((s) => ({ id: s.id, name: s.name, description: s.description })),
              service_areas: db.serviceAreas
                .filter((a) => a.artisan_id === art.id)
                .map((a) => ({ city: a.city, state: a.state, area: a.area })),
              portfolio: db.portfolio
                .filter((p) => p.artisan_id === art.id)
                .map((p) => ({ id: p.id, title: p.title, image_url: p.image_url })),
              user: artProf
                ? { first_name: artProf.first_name, last_name: artProf.last_name }
                : null,
            }
          : null,
      });
    }

    if (upperMethod === 'PATCH') {
      const nextStatus = body.status === 'verified' ? 'verified' : 'rejected';
      const now = new Date().toISOString();
      vr.status = nextStatus;
      vr.admin_notes = body.admin_notes ? String(body.admin_notes) : null;
      vr.reviewed_at = now;
      vr.reviewed_by = user.id;
      vr.updated_at = now;
      const art = db.artisanProfiles.find((a) => a.id === vr.artisan_id);
      if (art) {
        art.verification_status = nextStatus;
        art.verified_at = nextStatus === 'verified' ? now : null;
        art.updated_at = now;
      }
      return ok(vr, 'Verification reviewed');
    }
  }

  // ── Published Ads (Ranked by Visibility Tier) ────────────────
  if (path === '/ads/published' && upperMethod === 'GET') {
    const published = db.advertisements
      .filter((a) => a.status === 'published')
      .sort(
        (a, b) =>
          (b.visibility_rank ?? 1) - (a.visibility_rank ?? 1) ||
          b.submitted_at.localeCompare(a.submitted_at)
      );
    return ok(published);
  }

  // ── Business Workspace & Paid Subscriptions ──────────────────
  if (path === '/business/me') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');

    if (upperMethod === 'GET') {
      const biz = db.businesses.find((b) => b.user_id === user.id) ?? null;
      const quota = computeBusinessQuotaState(biz, db.advertisements);
      if (biz) {
        biz.posts_used_in_period = quota.postsUsed;
        biz.active_ads_count = db.advertisements.filter(
          (a) => a.business_id === biz.id && a.status === 'published'
        ).length;
      }
      const ads = biz
        ? db.advertisements
            .filter((a) => a.business_id === biz.id)
            .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at))
        : [];
      return ok({
        business: biz,
        ads,
        can_post: quota.canPost,
        lock_reason: quota.lockReason,
        posts_used: quota.postsUsed,
        post_limit: quota.postLimit,
        is_expired: quota.isExpired,
        plans: BUSINESS_SUBSCRIPTION_PLANS,
      });
    }

    if (upperMethod === 'PUT' || upperMethod === 'PATCH') {
      const now = new Date().toISOString();
      let biz = db.businesses.find((b) => b.user_id === user.id);
      const name = String(body.name ?? '').trim();
      const category = String(body.category ?? '').trim();
      const location = String(body.location ?? '').trim();
      const contactPhone = String(body.contact_phone ?? '').trim();
      const description = String(body.description ?? '').trim();

      if (!name || !location || !contactPhone) {
        return fail(400, 'BAD_REQUEST', 'Store name, shop location, and business phone are required');
      }

      if (!biz) {
        biz = {
          id: `biz-${user.id}-${Date.now()}`,
          user_id: user.id,
          name,
          category: category || 'Local Supplier & Retail',
          owner_name: `${user.first_name} ${user.last_name}`.trim() || 'Business Owner',
          location,
          city: String(body.city ?? 'Jalingo').trim() || 'Jalingo',
          state: String(body.state ?? 'Taraba').trim() || 'Taraba',
          description,
          contact_phone: contactPhone,
          contact_email: body.contact_email ? String(body.contact_email).trim() : null,
          logo_url: typeof body.logo_url === 'string' ? body.logo_url : null,
          status: 'pending_review',
          active_ads_count: 0,
          plan_id: null,
          plan_name: null,
          plan_price_ngn: 0,
          visibility_tier: 'standard',
          visibility_rank: 1,
          post_limit: 0,
          posts_used_in_period: 0,
          period_duration_days: 0,
          period_starts_at: null,
          period_ends_at: null,
          payment_status: 'awaiting_payment',
          payment_reference: null,
          payment_method: null,
          admin_notes: null,
          created_at: now,
          is_demonstration: false,
        };
        db.businesses.unshift(biz);
      } else {
        biz.name = name;
        biz.category = category || biz.category;
        biz.location = location;
        if (typeof body.city === 'string' && body.city.trim()) biz.city = body.city.trim();
        if (typeof body.state === 'string' && body.state.trim()) biz.state = body.state.trim();
        biz.description = description;
        biz.contact_phone = contactPhone;
        biz.contact_email = body.contact_email ? String(body.contact_email).trim() : null;
        if (typeof body.logo_url === 'string' || body.logo_url === null) {
          biz.logo_url = body.logo_url as string | null;
        }
      }
      return ok(biz, 'Business profile saved');
    }
  }

  if (path === '/business/subscribe' && upperMethod === 'POST') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');

    const planId = String(body.plan_id ?? '') as BusinessPlanId;
    const plan = BUSINESS_SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (!plan) return fail(400, 'BAD_REQUEST', 'Select a valid business visibility plan');

    const paymentRef = String(body.payment_reference ?? '').trim();
    if (!paymentRef) {
      return fail(400, 'BAD_REQUEST', 'Enter your payment or bank transfer reference to submit for verification');
    }

    const name = String(body.name ?? '').trim();
    const location = String(body.location ?? '').trim();
    const contactPhone = String(body.contact_phone ?? '').trim();
    if (!name || !location || !contactPhone) {
      return fail(400, 'BAD_REQUEST', 'Business name, shop address, and phone number are required');
    }

    const now = new Date().toISOString();
    let biz = db.businesses.find((b) => b.user_id === user.id);
    if (!biz) {
      biz = {
        id: `biz-${user.id}-${Date.now()}`,
        user_id: user.id,
        name,
        category: String(body.category ?? 'Local Supplier & Retail').trim() || 'Local Supplier & Retail',
        owner_name: `${user.first_name} ${user.last_name}`.trim() || 'Business Owner',
        location,
        city: String(body.city ?? 'Jalingo').trim() || 'Jalingo',
        state: String(body.state ?? 'Taraba').trim() || 'Taraba',
        description: String(body.description ?? '').trim(),
        contact_phone: contactPhone,
        contact_email: body.contact_email ? String(body.contact_email).trim() : null,
        logo_url: typeof body.logo_url === 'string' ? body.logo_url : null,
        status: 'pending_review',
        active_ads_count: 0,
        created_at: now,
        is_demonstration: false,
      };
      db.businesses.unshift(biz);
    } else {
      biz.name = name;
      if (typeof body.category === 'string' && body.category.trim()) biz.category = body.category.trim();
      biz.location = location;
      if (typeof body.description === 'string') biz.description = body.description.trim();
      biz.contact_phone = contactPhone;
      if (body.contact_email !== undefined) {
        biz.contact_email = body.contact_email ? String(body.contact_email).trim() : null;
      }
    }

    // Apply selected subscription tier in pending approval & payment verification state
    biz.plan_id = plan.id;
    biz.plan_name = plan.name;
    biz.plan_price_ngn = plan.price_ngn;
    biz.visibility_tier = plan.visibility_tier;
    biz.visibility_rank = plan.visibility_rank;
    biz.post_limit = plan.post_limit;
    biz.period_duration_days = plan.duration_days;
    biz.period_starts_at = null;
    biz.period_ends_at = null;
    biz.posts_used_in_period = 0;
    biz.payment_status = 'payment_verification_pending';
    biz.payment_reference = paymentRef;
    biz.payment_method = String(body.payment_method ?? 'Bank Transfer').trim() || 'Bank Transfer';
    biz.status = 'pending_review';
    biz.admin_notes = `Subscribed to ${plan.name} (₦${plan.price_ngn.toLocaleString()}). Awaiting admin payment verification & approval.`;

    return ok(
      biz,
      `Submitted ${plan.name} subscription (${paymentRef}). Ad posting unlocks once an administrator confirms payment and approves your business.`,
      201
    );
  }

  if (path === '/business/ads') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const biz = db.businesses.find((b) => b.user_id === user.id) ?? null;

    if (upperMethod === 'GET') {
      if (!biz) return ok([]);
      return ok(
        db.advertisements
          .filter((a) => a.business_id === biz.id)
          .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at))
      );
    }

    if (upperMethod === 'POST') {
      const quota = computeBusinessQuotaState(biz, db.advertisements);
      if (!biz || !quota.canPost) {
        return fail(403, 'SUBSCRIPTION_REQUIRED', quota.lockReason ?? 'Active paid and admin-approved subscription required.');
      }

      const title = String(body.title ?? '').trim();
      if (!title) return fail(400, 'BAD_REQUEST', 'Advertisement title is required');

      const now = new Date().toISOString();
      const plan = BUSINESS_SUBSCRIPTION_PLANS.find((p) => p.id === biz.plan_id);
      const created: AdvertisementRequest = {
        id: `ad-${Date.now()}`,
        business_id: biz.id,
        business_name: biz.name,
        contact_name: String(body.contact_name ?? biz.owner_name).trim() || biz.owner_name,
        contact_phone: String(body.contact_phone ?? biz.contact_phone).trim() || biz.contact_phone,
        contact_email: body.contact_email
          ? String(body.contact_email).trim()
          : biz.contact_email,
        ad_type: (body.ad_type as AdPlacementType) || 'shop_spotlight',
        title,
        headline: String(body.headline ?? title).trim() || title,
        description: String(body.description ?? '').trim(),
        banner_url: typeof body.banner_url === 'string' ? body.banner_url : null,
        target_location: String(body.target_location ?? biz.location).trim() || biz.location,
        duration_label: plan?.duration_label ?? `${biz.period_duration_days ?? 30} days`,
        fee_ngn: biz.plan_price_ngn ?? 0,
        plan_id: biz.plan_id ?? null,
        visibility_tier: biz.visibility_tier ?? 'standard',
        visibility_rank: biz.visibility_rank ?? 1,
        submitted_at: now,
        scheduled_start: body.scheduled_start ? String(body.scheduled_start) : null,
        expires_at: biz.period_ends_at ?? null,
        payment_status: 'confirmed',
        status: 'pending',
        admin_notes: null,
        is_demonstration: false,
      };

      db.advertisements.unshift(created);
      biz.posts_used_in_period = quota.postsUsed + 1;
      return ok(created, 'Advertisement submitted for administrator review & publication', 201);
    }
  }

  // ── Admin Businesses & Advertisements Moderation ─────────────
  if (path === '/admin/businesses' && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    if (user.role !== 'admin') return fail(403, 'FORBIDDEN', 'Admin access required');

    const sorted = [...db.businesses].map((biz) => {
      const quota = computeBusinessQuotaState(biz, db.advertisements);
      return {
        ...biz,
        posts_used_in_period: quota.postsUsed,
        active_ads_count: db.advertisements.filter(
          (a) => a.business_id === biz.id && a.status === 'published'
        ).length,
      };
    });
    return ok(sorted);
  }

  if (path.startsWith('/admin/businesses/') && upperMethod === 'PATCH') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    if (user.role !== 'admin') return fail(403, 'FORBIDDEN', 'Admin access required');

    const id = decodeURIComponent(path.slice('/admin/businesses/'.length));
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return fail(404, 'NOT_FOUND', 'Business not found');

    const action = String(body.action ?? '');
    const notes = typeof body.admin_notes === 'string' && body.admin_notes.trim()
      ? body.admin_notes.trim()
      : null;
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();

    if (action === 'approve' || action === 'approve_and_confirm_payment') {
      if (!biz.plan_id) {
        return fail(400, 'BAD_REQUEST', 'Business must select a subscription plan before activation');
      }
      const plan = BUSINESS_SUBSCRIPTION_PLANS.find((p) => p.id === biz.plan_id);
      const days = plan?.duration_days ?? biz.period_duration_days ?? 30;
      biz.payment_status = 'confirmed';
      biz.status = 'active';
      biz.period_starts_at = nowIso;
      biz.period_ends_at = new Date(nowMs + days * 86_400_000).toISOString();
      biz.posts_used_in_period = 0;
      biz.admin_notes =
        notes ?? `Payment confirmed and ${biz.plan_name ?? 'subscription'} approved (${biz.post_limit ?? 0} posts / ${days} days).`;
      return ok(biz, `Approved "${biz.name}" — posting unlocked for ${days} days`);
    }

    if (action === 'reject') {
      biz.status = 'rejected';
      biz.admin_notes = notes ?? 'Subscription payment or store details rejected by administrator.';
      return ok(biz, `Rejected "${biz.name}"`);
    }

    if (action === 'suspend') {
      biz.status = 'suspended';
      biz.admin_notes = notes ?? 'Business account suspended by administrator.';
      return ok(biz, `Suspended "${biz.name}"`);
    }

    return fail(400, 'BAD_REQUEST', 'Unsupported business moderation action');
  }

  if (path === '/admin/advertisements' && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    if (user.role !== 'admin') return fail(403, 'FORBIDDEN', 'Admin access required');

    const list = [...db.advertisements].sort(
      (a, b) =>
        (b.visibility_rank ?? 1) - (a.visibility_rank ?? 1) ||
        b.submitted_at.localeCompare(a.submitted_at)
    );
    return ok(list);
  }

  if (path.startsWith('/admin/advertisements/') && upperMethod === 'PATCH') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    if (user.role !== 'admin') return fail(403, 'FORBIDDEN', 'Admin access required');

    const id = decodeURIComponent(path.slice('/admin/advertisements/'.length));
    const ad = db.advertisements.find((a) => a.id === id);
    if (!ad) return fail(404, 'NOT_FOUND', 'Advertisement not found');

    const action = String(body.action ?? '');
    const notes = typeof body.admin_notes === 'string' && body.admin_notes.trim()
      ? body.admin_notes.trim()
      : null;
    const nowIso = new Date().toISOString();

    if (action === 'confirm_payment') {
      ad.payment_status = 'confirmed';
      if (ad.status === 'awaiting_payment' || ad.status === 'payment_verification_pending') {
        ad.status = 'approved';
      }
      if (notes) ad.admin_notes = notes;
      return ok(ad, `Confirmed payment for "${ad.title}"`);
    }

    if (action === 'publish') {
      ad.payment_status = 'confirmed';
      ad.status = 'published';
      ad.scheduled_start = ad.scheduled_start ?? nowIso;
      if (notes) ad.admin_notes = notes;
      const biz = db.businesses.find((b) => b.id === ad.business_id);
      if (biz) {
        biz.active_ads_count = db.advertisements.filter(
          (a) => a.business_id === biz.id && a.status === 'published'
        ).length;
      }
      return ok(ad, `Approved and published "${ad.title}"`);
    }

    if (action === 'reject') {
      ad.status = 'rejected';
      ad.admin_notes = notes ?? 'Rejected by administrator.';
      const biz = db.businesses.find((b) => b.id === ad.business_id);
      if (biz) {
        const quota = computeBusinessQuotaState(biz, db.advertisements);
        biz.posts_used_in_period = quota.postsUsed;
        biz.active_ads_count = db.advertisements.filter(
          (a) => a.business_id === biz.id && a.status === 'published'
        ).length;
      }
      return ok(ad, `Rejected "${ad.title}"`);
    }

    return fail(400, 'BAD_REQUEST', 'Unsupported advertisement moderation action');
  }

  // ── Notifications ────────────────────────────────────────────
  if (path === '/notifications' && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const scope = (params.get('scope') ?? 'account') as NotificationItem['scope'];
    const items = db.notifications
      .filter((n) => n.scope === scope)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return ok(items);
  }

  if (path === '/notifications/read-all' && upperMethod === 'PATCH') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const scope = body.scope as NotificationItem['scope'] | undefined;
    db.notifications.forEach((n) => {
      if (!scope || n.scope === scope) n.read = true;
    });
    return ok({ ok: true }, 'All notifications marked read');
  }

  if (path.startsWith('/notifications/') && path.endsWith('/read') && upperMethod === 'PATCH') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const id = decodeURIComponent(
      path.slice('/notifications/'.length, -'/read'.length)
    );
    const item = db.notifications.find((n) => n.id === id);
    if (item) item.read = true;
    return ok(item ?? null, 'Notification marked read');
  }

  // ── Admin Service Requests & Read-Only Negotiation Transcripts ──
  if (path === '/admin/requests' && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    if (user.role !== 'admin') return fail(403, 'FORBIDDEN', 'Admin access required');

    const rows = db.requests.map((r) => buildPopulatedRequest(db, r));
    return ok(rows);
  }

  if (path.startsWith('/admin/requests/') && upperMethod === 'GET') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    if (user.role !== 'admin') return fail(403, 'FORBIDDEN', 'Admin access required');
    const id = decodeURIComponent(path.slice('/admin/requests/'.length));
    const reqItem = db.requests.find((r) => r.id === id);
    if (!reqItem) return fail(404, 'NOT_FOUND', 'Request not found');
    const meta = getOrInitRequestMeta(db, reqItem);
    const offers = db.quotations
      .filter((q) => q.request_id === id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    const messages = db.messages
      .filter((m) => m.request_id === id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    return ok({
      request: buildPopulatedRequest(db, reqItem),
      offers,
      messages,
      final_agreement: meta.final_agreement,
    });
  }

  return fail(404, 'NOT_FOUND', `Route not found: ${upperMethod} ${path}`);
}
