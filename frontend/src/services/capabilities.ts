import { api } from '@/lib/api';
import {
  CapabilityId,
  CapabilityStatus,
  CAPABILITY_DEFINITIONS,
  deriveCapabilitiesFromProfile,
} from '@/types/capabilities';
import type { Profile, UserRole } from '@/types/database';
import type { OnboardingSubmissionPayload } from '@/types/marketplace';

const CAPABILITY_STORAGE_PREFIX = 'handyng_user_capabilities_v1:';

export interface AccountCapabilitiesState {
  activeCapabilities: CapabilityId[];
  statuses: Record<CapabilityId, CapabilityStatus>;
  persistenceAvailable: boolean;
  statusMessage: string;
}

export interface ActivateCapabilitiesResult {
  ok: boolean;
  persisted: boolean;
  unavailable?: boolean;
  capabilities?: CapabilityId[];
  message: string;
}

export function readStoredCapabilities(userId?: string | null): CapabilityId[] | null {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    const raw = window.localStorage.getItem(`${CAPABILITY_STORAGE_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CapabilityId[]) : null;
  } catch {
    return null;
  }
}

export function writeStoredCapabilities(userId: string | null | undefined, caps: CapabilityId[]) {
  if (typeof window === 'undefined' || !userId) return;
  try {
    const unique = Array.from(new Set<CapabilityId>(['find_services', ...caps]));
    window.localStorage.setItem(`${CAPABILITY_STORAGE_PREFIX}${userId}`, JSON.stringify(unique));
  } catch {
    // ignore storage errors
  }
}

/**
 * Resolves the user's current capabilities and status from their profile.
 */
export function getAccountCapabilities(
  profile: {
    user_id?: string | null;
    role?: UserRole | null;
    capabilities?: CapabilityId[] | null;
    city?: string | null;
    phone?: string | null;
  } | null | undefined
): AccountCapabilitiesState {
  const stored = readStoredCapabilities(profile?.user_id);
  const mergedInput =
    stored || profile?.capabilities
      ? {
          role: profile?.role,
          capabilities: Array.from(
            new Set<CapabilityId>([
              ...(profile?.capabilities ?? []),
              ...(stored ?? []),
            ])
          ),
        }
      : profile;

  const activeCapabilities = deriveCapabilitiesFromProfile(mergedInput);
  const statuses = {} as Record<CapabilityId, CapabilityStatus>;

  for (const def of CAPABILITY_DEFINITIONS) {
    if (activeCapabilities.includes(def.id)) {
      if (def.id === 'offer_services' && (!profile?.city || !profile?.phone)) {
        statuses[def.id] = 'pending_setup';
      } else {
        statuses[def.id] = 'active';
      }
    } else {
      statuses[def.id] = 'not_enabled';
    }
  }

  return {
    activeCapabilities,
    statuses,
    persistenceAvailable: true,
    statusMessage:
      'Your single HandyNG account supports multiple capabilities. Activate Offer Services to publish services and receive customer requests.',
  };
}

export async function activateAccountCapabilities(
  token: string | null,
  capabilities: CapabilityId[],
  userId?: string | null
): Promise<ActivateCapabilitiesResult> {
  if (!token) {
    return {
      ok: false,
      persisted: false,
      message: 'Please sign in to activate account capabilities.',
    };
  }

  const res = await api.post<{ profile: Profile; capabilities: CapabilityId[] }>(
    '/api/v1/users/me/capabilities',
    { capabilities },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  const savedCaps = res.data.capabilities;
  writeStoredCapabilities(userId ?? res.data.profile.user_id, savedCaps);

  return {
    ok: true,
    persisted: true,
    capabilities: savedCaps,
    message: res.message || 'Capability activated on your account.',
  };
}

export async function deactivateAccountCapability(
  token: string | null,
  capability: CapabilityId,
  userId?: string | null
): Promise<ActivateCapabilitiesResult> {
  if (!token) {
    return {
      ok: false,
      persisted: false,
      message: 'Please sign in to update account capabilities.',
    };
  }

  const res = await api.delete<{ profile: Profile; capabilities: CapabilityId[] }>(
    `/api/v1/users/me/capabilities/${encodeURIComponent(capability)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  const savedCaps = res.data.capabilities;
  writeStoredCapabilities(userId ?? res.data.profile.user_id, savedCaps);

  return {
    ok: true,
    persisted: true,
    capabilities: savedCaps,
    message: res.message || 'Capability deactivated.',
  };
}

export async function submitOnboardingProfile(
  token: string | null,
  payload: OnboardingSubmissionPayload,
  userId?: string | null
): Promise<{
  ok: boolean;
  persisted: boolean;
  capabilities?: CapabilityId[];
  message: string;
}> {
  if (!token) {
    return {
      ok: false,
      persisted: false,
      message: 'Please sign in to save your onboarding details.',
    };
  }

  const res = await api.post<{ profile: Profile; capabilities: CapabilityId[] }>(
    '/api/v1/onboarding',
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  writeStoredCapabilities(userId ?? res.data.profile.user_id, res.data.capabilities);

  return {
    ok: true,
    persisted: true,
    capabilities: res.data.capabilities,
    message: res.message || 'Your profile and capabilities have been saved.',
  };
}
