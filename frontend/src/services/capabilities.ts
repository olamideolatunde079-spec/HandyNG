import {
  CapabilityId,
  CapabilityStatus,
  CAPABILITY_DEFINITIONS,
  deriveCapabilitiesFromProfile,
} from '@/types/capabilities';
import type { UserRole } from '@/types/database';
import type { OnboardingSubmissionPayload } from '@/types/marketplace';

export interface AccountCapabilitiesState {
  activeCapabilities: CapabilityId[];
  statuses: Record<CapabilityId, CapabilityStatus>;
  persistenceAvailable: boolean;
  statusMessage: string;
}

export interface ActivateCapabilitiesResult {
  ok: false;
  persisted: false;
  unavailable: true;
  message: string;
}

/**
 * Resolves the user's current capabilities and status from their real backend profile.
 */
export function getAccountCapabilities(
  profile: {
    role?: UserRole | null;
    capabilities?: CapabilityId[] | null;
    city?: string | null;
    phone?: string | null;
  } | null | undefined
): AccountCapabilitiesState {
  const activeCapabilities = deriveCapabilitiesFromProfile(profile);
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
    persistenceAvailable: false,
    statusMessage:
      'Self-service capability persistence is pending backend database integration. Your default Find Services access and any existing Service Provider status remain active.',
  };
}

export async function activateAccountCapabilities(
  _token: string | null,
  _capabilities: CapabilityId[]
): Promise<ActivateCapabilitiesResult> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Saving additional capabilities requires the backend capability persistence API. Changes shown in this session are a preview until connected.',
  };
}

export async function deactivateAccountCapability(
  _token: string | null,
  _capability: CapabilityId
): Promise<ActivateCapabilitiesResult> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Capability deactivation requires the backend capability persistence endpoint. No server-side access was removed.',
  };
}

export async function submitOnboardingProfile(
  _token: string | null,
  _payload: OnboardingSubmissionPayload
): Promise<{
  ok: false;
  persisted: false;
  unavailable: true;
  message: string;
}> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Additional onboarding capability setups require the unified onboarding backend endpoint; personal profile details can be saved directly via /users/me.',
  };
}
