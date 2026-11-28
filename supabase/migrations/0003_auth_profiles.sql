-- Phase 3: automatically create a profile for every new Supabase Auth user.
-- Super Admin status is NEVER taken from user-supplied metadata; it is set only by SQL (see bootstrap_super_admin.sql).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_username text := lower(nullif(new.raw_user_meta_data->>'username', ''));
begin
  insert into public.profiles (id, full_name, email, username)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    new.email,
    case when v_username ~ '^[a-z0-9_.-]{3,40}$' then v_username end
  ) on conflict (id) do nothing;
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill: profiles for auth users created before this migration.
insert into public.profiles (id, full_name, email)
select id, split_part(email, '@', 1), email from auth.users
on conflict (id) do nothing;
