-- ============================================================
-- MIGRATION 008: Harden artisan_profiles permissions
-- ============================================================

BEGIN;

-- Remove all table and column privileges from client roles.
REVOKE ALL PRIVILEGES
ON TABLE public.artisan_profiles
FROM anon, authenticated;

-- Restore read access for signed-in users.
GRANT SELECT
ON TABLE public.artisan_profiles
TO authenticated;

-- Allow editing only ordinary business profile fields.
GRANT UPDATE (
  business_name,
  bio,
  years_experience,
  service_radius
)
ON TABLE public.artisan_profiles
TO authenticated;

COMMIT;
