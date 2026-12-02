-- ============================================================
-- MIGRATION 010: Harden verification workflow
-- ============================================================

BEGIN;

-- An artisan can have only one pending verification request.
-- Previously approved and rejected requests remain untouched.
CREATE UNIQUE INDEX IF NOT EXISTS
    verification_requests_one_pending_per_artisan
ON public.verification_requests (artisan_id)
WHERE status = 'pending';

COMMIT;
