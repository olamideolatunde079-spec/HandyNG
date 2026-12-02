-- ============================================================
-- MIGRATION 011: Atomic verification operations
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Submit a verification request atomically.
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.submit_verification_request(
    p_artisan_id uuid,
    p_document_type text,
    p_document_url text
)
RETURNS public.verification_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_request public.verification_requests%ROWTYPE;
BEGIN
    -- Validate the submitted document details.
    IF NULLIF(trim(p_document_type), '') IS NULL
       OR NULLIF(trim(p_document_url), '') IS NULL THEN
        RAISE EXCEPTION 'Document type and document path are required';
    END IF;

    -- Ensure the document belongs to this artisan.
    IF p_document_url NOT LIKE p_artisan_id::text || '/%' THEN
        RAISE EXCEPTION 'Document path does not belong to this artisan';
    END IF;

    -- Lock the artisan profile to prevent concurrent submissions
    -- or a submission racing with an approval.
    PERFORM 1
    FROM public.artisan_profiles
    WHERE id = p_artisan_id
      AND verification_status <> 'verified'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Artisan profile not found or already verified';
    END IF;

    -- Insert the request. The unique partial index from
    -- migration 010 prevents concurrent pending submissions.
    INSERT INTO public.verification_requests (
        artisan_id,
        document_type,
        document_url,
        status
    )
    VALUES (
        p_artisan_id,
        p_document_type,
        p_document_url,
        'pending'
    )
    RETURNING * INTO v_request;

    -- Update the artisan profile in the same transaction.
    UPDATE public.artisan_profiles
    SET
        verification_status = 'pending',
        verification_submitted_at = now(),
        verified_at = NULL
    WHERE id = p_artisan_id;

    RETURN v_request;
END;
$$;


-- ------------------------------------------------------------
-- 2. Review a verification request atomically.
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.review_verification_request(
    p_request_id uuid,
    p_admin_user_id uuid,
    p_status public.verification_status,
    p_admin_notes text DEFAULT NULL
)
RETURNS public.verification_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_request public.verification_requests%ROWTYPE;
    v_artisan_id uuid;
BEGIN
    -- A review must identify the administrator responsible.
    IF p_admin_user_id IS NULL THEN
        RAISE EXCEPTION 'Admin user ID is required';
    END IF;

    -- Only approval or rejection is permitted.
    IF p_status IS NULL OR p_status NOT IN ('verified', 'rejected') THEN
        RAISE EXCEPTION 'Review status must be verified or rejected';
    END IF;

    IF p_status = 'rejected'
       AND NULLIF(trim(p_admin_notes), '') IS NULL THEN
        RAISE EXCEPTION 'A rejection reason is required';
    END IF;

    -- Find the artisan linked to this request.
    SELECT artisan_id
    INTO v_artisan_id
    FROM public.verification_requests
    WHERE id = p_request_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Verification request not found';
    END IF;

    -- Lock the artisan profile first. Submission uses the same
    -- lock order, reducing the risk of database deadlocks.
    PERFORM 1
    FROM public.artisan_profiles
    WHERE id = v_artisan_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Artisan profile not found';
    END IF;

    -- Now lock the request to prevent simultaneous reviews.
    SELECT *
    INTO v_request
    FROM public.verification_requests
    WHERE id = p_request_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Verification request not found';
    END IF;

    IF v_request.status <> 'pending' THEN
        RAISE EXCEPTION 'This verification request has already been reviewed';
    END IF;

    -- Update the request.
    UPDATE public.verification_requests
    SET
        status = p_status,
        admin_notes = p_admin_notes,
        reviewed_at = now(),
        reviewed_by = p_admin_user_id
    WHERE id = p_request_id
    RETURNING * INTO v_request;

    -- Update the artisan profile in the same transaction.
    UPDATE public.artisan_profiles
    SET
        verification_status = p_status,
        verified_at = CASE
            WHEN p_status = 'verified' THEN now()
            ELSE NULL
        END
    WHERE id = v_request.artisan_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Artisan profile not found';
    END IF;

    RETURN v_request;
END;
$$;


-- ------------------------------------------------------------
-- 3. Restrict execution to the backend service-role client.
-- ------------------------------------------------------------

REVOKE ALL ON FUNCTION public.submit_verification_request(
    uuid, text, text
) FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.review_verification_request(
    uuid, uuid, public.verification_status, text
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.submit_verification_request(
    uuid, text, text
) TO service_role;

GRANT EXECUTE ON FUNCTION public.review_verification_request(
    uuid, uuid, public.verification_status, text
) TO service_role;

COMMIT;
