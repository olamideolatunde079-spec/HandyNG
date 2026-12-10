import type { UserRole } from './database';

/**
 * Canonical HandyNG account capability identifiers.
 * One account can hold multiple capabilities simultaneously.
 */
export type CapabilityId =
  | 'find_services'
  | 'offer_services'
  | 'find_employment'
  | 'hire_workers'
  | 'business';

export type CapabilityStatus = 'active' | 'pending_setup' | 'not_enabled' | 'suspended';

export interface CapabilityDefinition {
  id: CapabilityId;
  title: string;
  shortTitle: string;
  description: string;
  highlights: string[];
  isDefault: boolean;
  /** Whether backend routes for this capability's workspace currently exist. */
  workspaceAvailable: boolean;
  workspaceHref?: string;
  workspaceLabel?: string;
}

export const CAPABILITY_DEFINITIONS: CapabilityDefinition[] = [
  {
    id: 'find_services',
    title: 'Find & hire artisans',
    shortTitle: 'Find Services',
    description:
      'Browse verified service providers, send structured job requests, track work progress, and leave reviews.',
    highlights: [
      'Included automatically on every HandyNG account',
      'Send service requests across Jalingo, Taraba State & Nigeria',
      'Track job progress and submit verified customer reviews',
    ],
    isDefault: true,
    workspaceAvailable: true,
    workspaceHref: '/artisans',
    workspaceLabel: 'Browse Artisans',
  },
  {
    id: 'offer_services',
    title: 'Offer services',
    shortTitle: 'Offer Services',
    description:
      'List your trade services, define coverage areas, complete identity verification, and receive customer job requests.',
    highlights: [
      'Publish services with fixed, starting-from, or negotiable pricing',
      'Submit identity verification for the Verified Artisan badge',
      'Accept, start, and complete incoming customer requests',
    ],
    isDefault: false,
    workspaceAvailable: true,
    workspaceHref: '/artisan/dashboard',
    workspaceLabel: 'Open Service Provider Portal',
  },
  {
    id: 'find_employment',
    title: 'Find employment',
    shortTitle: 'Find Employment',
    description:
      'Explore local job vacancies from employers and workshops and contact hiring businesses directly.',
    highlights: [
      'Discover skilled trade and everyday job openings near you',
      'Highlight your experience and trade background',
      'Contact employers directly on published vacancies',
    ],
    isDefault: false,
    workspaceAvailable: true,
    workspaceHref: '/dashboard/jobs',
    workspaceLabel: 'Explore Employment',
  },
  {
    id: 'hire_workers',
    title: 'Hire workers',
    shortTitle: 'Hire Workers',
    description:
      'Submit job vacancies for HandyNG administrator review and connect with local workers across Taraba and Nigeria.',
    highlights: [
      'Submit structured vacancy listings for admin review and publication',
      'No formal incorporation required for individual or shop employers',
      'Receive direct inquiries from interested job seekers',
    ],
    isDefault: false,
    workspaceAvailable: true,
    workspaceHref: '/dashboard/hire',
    workspaceLabel: 'Open Hiring Workspace',
  },
  {
    id: 'business',
    title: 'Business participation',
    shortTitle: 'Business',
    description:
      'Present your store, equipment supply business, or local enterprise and request administrator-managed advertisements.',
    highlights: [
      'Showcase tool stores, building suppliers, or local enterprises',
      'Reach artisans and customers across Jalingo and Nigeria',
      'Submit sponsored listing requests for admin moderation',
    ],
    isDefault: false,
    workspaceAvailable: true,
    workspaceHref: '/dashboard/business',
    workspaceLabel: 'Open Business & Ads',
  },
];

export const ADDITIONAL_CAPABILITY_IDS: CapabilityId[] = [
  'offer_services',
  'find_employment',
  'hire_workers',
  'business',
];

/**
 * Derives active capabilities from the persisted user profile.
 * Preserves full backward compatibility for existing customer, artisan, and admin accounts.
 * Admin privileges are never represented as a user-selectable capability.
 */
export function deriveCapabilitiesFromProfile(
  profile: { role?: UserRole | null; capabilities?: CapabilityId[] | null } | null | undefined
): CapabilityId[] {
  const active = new Set<CapabilityId>(['find_services']);

  if (profile?.role === 'artisan') {
    active.add('offer_services');
  }

  if (Array.isArray(profile?.capabilities)) {
    for (const cap of profile.capabilities) {
      if (
        cap === 'find_services' ||
        cap === 'offer_services' ||
        cap === 'find_employment' ||
        cap === 'hire_workers' ||
        cap === 'business'
      ) {
        active.add(cap);
      }
    }
  }

  return CAPABILITY_DEFINITIONS.map((c) => c.id).filter((id) => active.has(id));
}

export function getCapabilityDefinition(id: CapabilityId): CapabilityDefinition {
  const found = CAPABILITY_DEFINITIONS.find((c) => c.id === id);
  if (!found) {
    return CAPABILITY_DEFINITIONS[0];
  }
  return found;
}
