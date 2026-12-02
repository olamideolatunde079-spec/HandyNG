-- ============================================================
-- MIGRATION 009: Harden verification_requests permissions
-- ============================================================

BEGIN;

-- Verification requests must be accessed through the protected
-- backend API, not directly by anonymous or signed-in clients.
REVOKE ALL PRIVILEGES
ON TABLE public.verification_requests
FROM anon, authenticated;

COMMIT;
