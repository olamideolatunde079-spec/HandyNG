import {
  CapabilityId,
  deriveCapabilitiesFromProfile,
} from '@/types/capabilities';
import type { UserRole } from '@/types/database';

export interface AccountCapabilitiesState {
  activeCapabilities: CapabilityId[];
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
 * Resolves the user's current capabilities from their real backend profile.
 *
 * Note: Multi-capability persistence endpoints are handled in a separate backend
 * migration. Until those endpoints exist, active capabilities are derived
 * honestly from the authenticated user's persisted profile role without
 * fabricating API responses or storing state in localStorage/user_metadata.
 */
export function getAccountCapabilities(
  profile: { role?: UserRole | null; capabilities?: CapabilityId[] | null } | null | undefined
): AccountCapabilitiesState {
  return {
    activeCapabilities: deriveCapabilitiesFromProfile(profile),
    persistenceAvailable: false,
    statusMessage:
      'Self-service capability activation is pending backend database integration. Your default Find Services access and any existing Service Provider status remain active.',
  };
}

/**
 * Frontend integration point for activating additional capabilities.
 * Does not invent backend endpoints or simulate persistence.
 */
export async function activateAccountCapabilities(
  _token: string | null,
  _capabilities: CapabilityId[]
): Promise<ActivateCapabilitiesResult> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Saving additional capabilities is not available yet because the capability persistence API has not been connected on the backend. No changes were saved.',
  };
}
