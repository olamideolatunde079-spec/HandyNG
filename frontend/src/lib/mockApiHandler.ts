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
      created_at: now,
      updated_at: now,
    };
    db.profiles.push(prof);
  }

  if (role === 'artisan' && !db.artisanProfiles.some((a) => a.user_id === id)) {
    db.artisanProfiles.push({
      id: `art-${id}`,
      user_id: id,
      business_name: `${first_name} ${last_name}`.trim(),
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
    });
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
    const ap = db.artisanProfiles.find((a) => a.user_id === user.id);
    if (!ap) return fail(404, 'ARTISAN_PROFILE_NOT_FOUND', 'Artisan profile not found');
    return ok(db.services.filter((s) => s.artisan_id === ap.id));
  }

  if (path === '/services' && upperMethod === 'POST') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const ap = db.artisanProfiles.find((a) => a.user_id === user.id);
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
    return ok(created, 'Service created', 201);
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
    return ok(existing, 'Service updated');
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

      const populated = list.map((r) => {
        const srv = r.service_id ? db.services.find((s) => s.id === r.service_id) : null;
        const art = db.artisanProfiles.find((a) => a.id === r.artisan_id);
        const artProf = art ? db.profiles.find((p) => p.user_id === art.user_id) : null;
        const custProf = db.profiles.find((p) => p.user_id === r.customer_id);
        return {
          ...r,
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
      });

      return ok(populated);
    }

    if (upperMethod === 'POST') {
      const now = new Date().toISOString();
      const created = {
        id: `req-${Date.now()}`,
        customer_id: user.id,
        artisan_id: String(body.artisan_id ?? ''),
        service_id: body.service_id ? String(body.service_id) : null,
        title: String(body.title ?? ''),
        description: String(body.description ?? ''),
        location: String(body.location ?? ''),
        preferred_date: body.preferred_date ? String(body.preferred_date) : null,
        preferred_time: body.preferred_time ? String(body.preferred_time) : null,
        status: 'pending' as RequestStatus,
        estimated_price: typeof body.estimated_price === 'number' ? body.estimated_price : null,
        created_at: now,
        updated_at: now,
      };
      db.requests.unshift(created);
      return ok(created, 'Service request created', 201);
    }
  }

  if (path.startsWith('/requests/')) {
    const user = resolveUserFromAuth(authHeader);
    if (!user) return fail(401, 'UNAUTHORIZED', 'Authentication required');
    const id = path.slice('/requests/'.length);
    const reqItem = db.requests.find((r) => r.id === id);
    if (!reqItem) return fail(404, 'NOT_FOUND', 'Request not found');

    if (upperMethod === 'GET') return ok(reqItem);
    if (upperMethod === 'PATCH') {
      if (body.status) reqItem.status = body.status as RequestStatus;
      if ('estimated_price' in body) {
        reqItem.estimated_price =
          typeof body.estimated_price === 'number' ? body.estimated_price : null;
      }
      reqItem.updated_at = new Date().toISOString();
      return ok(reqItem, 'Request updated');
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

  return fail(404, 'NOT_FOUND', `Route not found: ${upperMethod} ${path}`);
}
