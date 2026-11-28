-- Phase 6.5: Business Owner Account Portal. Incremental: keeps all existing data and logins.

-- 1) Portal profile fields (existing profiles stay valid; portal_enabled defaults to true).
alter table profiles add column if not exists phone text;
alter table profiles add column if not exists business_name text;
alter table profiles add column if not exists business_type text;
alter table profiles add column if not exists portal_enabled boolean not null default true;

-- Carry known details over for owners created in Phase 6.
update profiles p set phone = b.contact_number, business_name = b.name, business_type = b.business_type
from business_memberships m join businesses b on b.id = m.business_id
where m.user_id = p.id and m.role = 'business_owner' and p.phone is null;

-- New sign-ups copy the optional fields from the registration form.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_username text := lower(nullif(new.raw_user_meta_data->>'username', ''));
begin
  insert into public.profiles (id, full_name, email, username, phone, business_name, business_type)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    new.email,
    case when v_username ~ '^[a-z0-9_.-]{3,40}$' then v_username end,
    left(nullif(new.raw_user_meta_data->>'phone', ''), 30),
    left(nullif(new.raw_user_meta_data->>'business_name', ''), 120),
    left(nullif(new.raw_user_meta_data->>'business_type', ''), 60)
  ) on conflict (id) do nothing;
  return new;
end $$;

-- Owners may edit ONLY these four columns of their own profile (never is_super_admin, email or username).
revoke update on profiles from authenticated;
grant update (full_name, phone, business_name, business_type) on profiles to authenticated;
create policy profiles_self_update on profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- 2) Appointments now belong to an account and carry the requested dashboard access period.
alter table business_appointments add column if not exists owner_user_id uuid references profiles(id) on delete set null;
alter table business_appointments add column if not exists requested_start_date date;
alter table business_appointments add column if not exists requested_end_date date;   -- inclusive last day
alter table business_appointments add column if not exists requested_operating_days text not null default 'both'
  check (requested_operating_days in ('weekdays', 'weekends', 'both'));
alter table business_appointments add column if not exists approval_notes text;
alter table business_appointments add column if not exists rejection_reason text;
alter table business_appointments add constraint requested_range_valid
  check (requested_start_date is null or requested_end_date is null or requested_end_date >= requested_start_date);
create index if not exists business_appointments_owner_idx on business_appointments (owner_user_id, status);

-- Link appointments from Phases 5 and 6 to the matching account by email.
update business_appointments a set owner_user_id = p.id
from profiles p where a.owner_user_id is null and lower(p.email) = lower(a.email);

-- Owners can read only their own requests. Inserts and cancellations go through the server, never directly.
create policy appointments_owner_read on business_appointments for select using (owner_user_id = auth.uid());

-- 3) Weekend meetings are allowed when availability exists (edit or deactivate rows in Table Editor any time).
insert into appointment_availability (day_of_week, start_time, end_time, slot_minutes)
select d, '09:00'::time, '12:00'::time, 30 from (values (0), (6)) as v(d)
where not exists (select 1 from appointment_availability where day_of_week in (0, 6));

-- 4) Approval notifications now reach the owner personally (so they can be marked as read).
create or replace function public.approve_appointment(p_appointment uuid, p_owner uuid, p_slug text, p_starts timestamptz, p_expires timestamptz, p_actor uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare a business_appointments%rowtype; b uuid;
begin
  select * into a from business_appointments where id = p_appointment for update;
  if not found then raise exception 'APPOINTMENT_NOT_FOUND'; end if;
  if a.status not in ('pending', 'rescheduled') or a.business_id is not null then raise exception 'APPOINTMENT_NOT_OPEN'; end if;
  if p_expires <= p_starts then raise exception 'INVALID_PERIOD'; end if;

  insert into businesses (slug, name, owner_name, email, contact_number, business_type, address, status)
  values (p_slug, a.business_name, a.owner_name, a.email, a.contact_number, a.business_type, a.business_address, 'pending_activation')
  returning id into b;
  insert into business_access_periods (business_id, starts_at, expires_at, approved_by) values (b, p_starts, p_expires, p_actor);
  insert into business_settings (business_id) values (b);
  insert into business_branding (business_id) values (b);
  insert into business_memberships (business_id, user_id, role) values (b, p_owner, 'business_owner');
  perform refresh_business_status(b);
  update business_appointments set status = 'approved', business_id = b, owner_user_id = coalesce(owner_user_id, p_owner) where id = p_appointment;
  insert into admin_audit_logs (actor_id, business_id, action, details)
  values (p_actor, b, 'appointment_approved', jsonb_build_object('reference', a.reference, 'starts_at', p_starts, 'expires_at', p_expires,
          'requested_start', a.requested_start_date, 'requested_end', a.requested_end_date));
  insert into notifications (business_id, recipient_user_id, audience, title, body)
  values (b, p_owner, 'business', 'Account approved', 'Your Queue Dashboard access has been approved.');
  return b;
end $$;

-- Admin edits of an existing approved period; the business status is recomputed.
create or replace function public.modify_access_period(p_period uuid, p_starts timestamptz, p_expires timestamptz, p_actor uuid)
returns business_status language plpgsql security definer set search_path = public as $$
declare b uuid; s business_status;
begin
  if p_expires <= p_starts then raise exception 'INVALID_PERIOD'; end if;
  update business_access_periods set starts_at = p_starts, expires_at = p_expires where id = p_period returning business_id into b;
  if b is null then raise exception 'PERIOD_NOT_FOUND'; end if;
  s := refresh_business_status(b);
  insert into admin_audit_logs (actor_id, business_id, action, details)
  values (p_actor, b, 'access_period_modified', jsonb_build_object('starts_at', p_starts, 'expires_at', p_expires));
  return s;
end $$;
revoke all on function public.approve_appointment(uuid, uuid, text, timestamptz, timestamptz, uuid), public.modify_access_period(uuid, timestamptz, timestamptz, uuid) from public, anon, authenticated;
grant execute on function public.approve_appointment(uuid, uuid, text, timestamptz, timestamptz, uuid), public.modify_access_period(uuid, timestamptz, timestamptz, uuid) to service_role;
