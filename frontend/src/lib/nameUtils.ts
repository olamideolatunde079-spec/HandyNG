/**
 * Helpers for displaying and submitting a single "Full name" field while preserving
 * `first_name` and `last_name` compatibility with backend APIs and Supabase profiles.
 */

export function formatFullName(
  firstName?: string | null,
  lastName?: string | null
): string {
  return [firstName?.trim() ?? '', lastName?.trim() ?? '']
    .filter(Boolean)
    .join(' ');
}

export function splitFullName(fullName: string): {
  first_name: string;
  last_name: string;
} {
  const normalized = fullName.trim().replace(/\s+/g, ' ');
  if (!normalized) {
    return { first_name: '', last_name: '' };
  }
  const spaceIdx = normalized.indexOf(' ');
  if (spaceIdx === -1) {
    return { first_name: normalized, last_name: '' };
  }
  return {
    first_name: normalized.slice(0, spaceIdx).trim(),
    last_name: normalized.slice(spaceIdx + 1).trim(),
  };
}
