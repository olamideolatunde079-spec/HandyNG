-- ============================================================
-- Migration 007: Restore secure RLS helper permissions
-- ============================================================

-- First, remove default PUBLIC and client access from all
-- internal helper functions.

revoke all on function public.get_my_role()
  from public, anon, authenticated;

revoke all on function public.is_admin()
  from public, anon, authenticated;

revoke all on function public.is_artisan_owner(uuid)
  from public, anon, authenticated;

revoke all on function public.create_artisan_profile_on_register()
  from public, anon, authenticated;

revoke all on function public.update_artisan_rating()
  from public, anon, authenticated;

revoke all on function public.set_updated_at()
  from public, anon, authenticated;

-- Restore access only to the three functions required
-- by authenticated users' RLS policies.

grant execute on function public.get_my_role()
  to authenticated;

grant execute on function public.is_admin()
  to authenticated;

grant execute on function public.is_artisan_owner(uuid)
  to authenticated;
