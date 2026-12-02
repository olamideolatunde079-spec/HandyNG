
-- ============================================================
-- Migration 006: Auth profile creation and role protection
-- ============================================================

-- 1. Create a profile automatically when Supabase Auth
--    registers a new user.
create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
begin
  requested_role := lower(
    coalesce(new.raw_user_meta_data ->> 'role', 'customer')
  );

  insert into public.profiles (
    user_id,
    first_name,
    last_name,
    role
  )
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'first_name'), ''),
      'User'
    ),
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'last_name'), ''),
      ''
    ),
    case
      when requested_role = 'artisan'
        then 'artisan'::public.user_role
      else 'customer'::public.user_role
    end
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- 2. Create profiles for existing Auth users who don't have one.
--    Existing profiles are preserved.
insert into public.profiles (
  user_id,
  first_name,
  last_name,
  role
)
select
  users.id,
  coalesce(
    nullif(trim(users.raw_user_meta_data ->> 'first_name'), ''),
    'User'
  ),
  coalesce(
    nullif(trim(users.raw_user_meta_data ->> 'last_name'), ''),
    ''
  ),
  case
    when lower(coalesce(users.raw_user_meta_data ->> 'role', 'customer')) = 'artisan'
      then 'artisan'::public.user_role
    else 'customer'::public.user_role
  end
from auth.users as users
on conflict (user_id) do nothing;

-- 2. Attach the profile-creation function to Supabase Auth.
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user_profile();

-- 3. Remove direct profile insertion by authenticated users.
--    The database trigger now creates profiles.
drop policy if exists "profiles: users can insert own profile"
  on public.profiles;

revoke insert on table public.profiles from authenticated;

-- 4. Prevent authenticated users from changing their role.
--    Retain permission to update ordinary profile information.
revoke update on table public.profiles from authenticated;

grant update (
  first_name,
  last_name,
  phone,
  avatar_url,
  city,
  state,
  address
)
on table public.profiles to authenticated;

-- 5. Restrict direct execution of the trigger function.
revoke all on function public.handle_new_user_profile()
  from public, anon, authenticated;
