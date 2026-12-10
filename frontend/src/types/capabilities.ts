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
  workspaceAvailable: boolean;
  workspaceHref?: string;
  workspaceLabel?: string;
}

export const CAPABILITY_DEFINITIONS: CapabilityDefinition[] = [
  {
    id: 'find_services',
    title: 'Find & contact artisans',
    shortTitle: 'Find Services',
    description:
      'Browse verified service providers, send structured enquiries, negotiate terms, and settle directly with artisans.',
    highlights: [
      'Included automatically on every HandyNG account',
      'Send service enquiries across Jalingo, Taraba State & Nigeria',
      'Negotiate scope directly and leave verified customer reviews',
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
      'Publish trade services with a New Provider Trial or Artisan Subscription, verify your ID, and connect directly with customers.',
    highlights: [
      'Start with an eligible New Provider Trial or Basic / Featured plan',
      'Submit identity verification for the Verified Artisan badge',
      'Receive customer enquiries, negotiate quotes, and settle directly',
    ],
    isDefault: false,
    workspaceAvailable: true,
    workspaceHref: '/artisan/dashboard',
    workspaceLabel: 'Open Provider Studio',
  },
  {
    id: 'find_employment',
    title: 'Find employment',
    shortTitle: 'Find Employment',
    description:
      'Build your skills profile, browse local job vacancies for free, optionally boost discoverability, and contact employers directly.',
    highlights: [
      'Browse all published job vacancies and employers at zero cost',
      'Create a skills profile and toggle employer discoverability',
      'Optional visibility boosts to highlight your profile to hiring firms',
    ],
    isDefault: false,
    workspaceAvailable: true,
    workspaceHref: '/dashboard/jobs',
    workspaceLabel: 'Open Job Seeker Workspace',
  },
  {
    id: 'hire_workers',
    title: 'Hire workers',
    shortTitle: 'Hire Workers',
    description:
      'Publish job vacancies, browse discoverable skilled job seekers, and contact candidates directly across Taraba and Nigeria.',
    highlights: [
      'Submit standard or featured vacancies for review and publication',
      'Discover skilled candidates by trade, LGA, and availability',
      'Settle employment terms directly with candidates outside HandyNG',
    ],
    isDefault: false,
    workspaceAvailable: true,
    workspaceHref: '/dashboard/hire',
    workspaceLabel: 'Open Employer Workspace',
  },
  {
    id: 'business',
    title: 'Business participation & advertising',
    shortTitle: 'Business',
    description:
      'Present your store, equipment supply business, or local enterprise and publish sponsored ads via online or manual payment.',
    highlights: [
      'Showcase hardware stores, solar depots, or local enterprises',
      'Preview your ad placement before submitting for moderation',
      'Pay via online checkout or manual bank transfer verification',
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
