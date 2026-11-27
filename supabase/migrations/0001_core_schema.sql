-- Phase 1: core schema, helper functions, RLS, realtime.
-- Run once in Supabase SQL Editor. Later phases add NEW numbered migrations only.
create extension if not exists pgcrypto;

create type app_role as enum ('super_admin','business_owner','business_manager','counter_employee');
create type business_status as enum ('pending_activation','active','expired','suspended');
create type appointment_status as enum ('pending','approved','rejected','rescheduled','completed','cancelled');
create type ticket_status as enum ('waiting','called','serving','completed','skipped','cancelled');

-- ===== Platform-level =====
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  username text unique check (username ~ '^[a-z0-9_.-]{3,40}$'),
  email text not null,
  is_super_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table businesses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  name text not null,
  owner_name text not null,
  email text not null,
  contact_number text,
  business_type text,
  address text,
  timezone text not null default 'Asia/Manila',
  status business_status not null default 'pending_activation',
  registration_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table business_memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role app_role not null check (role <> 'super_admin'),
  counter_id uuid,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create table business_appointments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  business_id uuid references businesses(id) on delete set null,
  business_name text not null,
  owner_name text not null,
  email text not null,
  contact_number text not null,
  business_type text not null,
  business_address text not null,
  purpose text not null,
  additional_info text,
  slot_start timestamptz not null,
  slot_end timestamptz not null,
  status appointment_status not null default 'pending',
  created_at timestamptz not null default now(),
  check (slot_end > slot_start)
);
-- Prevent overlapping active appointment slots
alter table business_appointments add constraint no_overlapping_appointments
  exclude using gist (tstzrange(slot_start, slot_end) with &&)
  where (status in ('pending','approved','rescheduled'));

create table appointment_availability (
  id uuid primary key default gen_random_uuid(),
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  slot_minutes int not null default 30 check (slot_minutes > 0),
  is_active boolean not null default true,
  check (end_time > start_time)
);

create table business_access_periods (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  starts_at timestamptz not null,
  expires_at timestamptz not null,           -- EXCLUSIVE end (UTC)
  approved_by uuid references profiles(id),
  notes text,
  created_at timestamptz not null default now(),
  check (expires_at > starts_at)
);

create table access_extension_requests (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  requested_by uuid references profiles(id),
  message text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table website_settings (
  id smallint primary key default 1 check (id = 1),
  site_name text not null default 'Multi-Queue',
  primary_color text not null default '#2563EB' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  secondary_color text not null default '#4F46E5' check (secondary_color ~ '^#[0-9A-Fa-f]{6}$'),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into website_settings (id) values (1);

-- ===== Tenant-owned =====
create table business_settings (
  business_id uuid primary key references businesses(id) on delete cascade,
  operating_hours jsonb not null default '{}'::jsonb,
  numbering_reset text not null default 'daily' check (numbering_reset in ('daily','never')),
  session_hours int not null default 24 check (session_hours between 1 and 168),
  updated_at timestamptz not null default now()
);

create table business_branding (
  business_id uuid primary key references businesses(id) on delete cascade,
  logo_path text,
  primary_color text not null default '#2563EB' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  secondary_color text not null default '#4F46E5' check (secondary_color ~ '^#[0-9A-Fa-f]{6}$'),
  welcome_text text,
  updated_at timestamptz not null default now()
);

create table services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  description text,
  prefix text not null check (prefix ~ '^[A-Z0-9]{1,4}$'),
  est_minutes int not null default 10 check (est_minutes > 0),
  priority int not null default 0,
  is_active boolean not null default true,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (business_id, prefix),
  unique (id, business_id)
);

create table service_counters (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  assigned_user_id uuid references profiles(id),
  is_active boolean not null default true,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, business_id)
);

-- many-to-many; composite FKs guarantee both sides belong to the SAME business
create table counter_services (
  business_id uuid not null,
  counter_id uuid not null,
  service_id uuid not null,
  primary key (counter_id, service_id),
  foreign key (counter_id, business_id) references service_counters(id, business_id) on delete cascade,
  foreign key (service_id, business_id) references services(id, business_id) on delete cascade
);

create table customer_registrations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  service_id uuid not null,
  contact_number text,
  additional_info text check (char_length(additional_info) <= 500),
  idempotency_key text not null,               -- duplicate-submission guard
  created_at timestamptz not null default now(),
  foreign key (service_id, business_id) references services(id, business_id),
  unique (business_id, idempotency_key)
);

create table queue_tickets (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  registration_id uuid not null references customer_registrations(id) on delete cascade,
  service_id uuid not null,
  counter_id uuid,
  queue_date date not null,
  sequence_no int not null,
  queue_number text not null,
  status ticket_status not null default 'waiting',
  recovery_code_hash text,
  called_at timestamptz,
  serving_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (service_id, business_id) references services(id, business_id),
  unique (business_id, queue_date, queue_number),
  unique (id, business_id)
);
create index on queue_tickets (business_id, status, created_at);

-- atomic per-service sequence counters
create table queue_counters (
  business_id uuid not null references businesses(id) on delete cascade,
  service_id uuid not null,
  queue_date date not null,
  last_value int not null default 0,
  primary key (business_id, service_id, queue_date)
);

create table queue_events (
  id bigint generated always as identity primary key,
  business_id uuid not null references businesses(id) on delete cascade,
  ticket_id uuid not null references queue_tickets(id) on delete cascade,
  event_type text not null,
  actor_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- tokens are stored HASHED only
create table customer_portal_sessions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  ticket_id uuid not null references queue_tickets(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- QR carries only this random reference, never session credentials
create table ticket_verification_records (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  ticket_id uuid not null references queue_tickets(id) on delete cascade,
  verification_ref text not null unique default encode(gen_random_bytes(16),'hex'),
  created_at timestamptz not null default now()
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  recipient_user_id uuid references profiles(id) on delete cascade,
  ticket_id uuid references queue_tickets(id) on delete cascade,
  audience text not null check (audience in ('super_admin','business','customer')),
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table password_reset_audit_logs (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid references profiles(id) on delete set null,
  performed_by uuid references profiles(id) on delete set null,
  action text not null,
  created_at timestamptz not null default now()
);

create table admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles(id) on delete set null,
  business_id uuid references businesses(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ===== Access helpers (SECURITY DEFINER so RLS policies can call them) =====
create function is_super_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_super_admin from profiles where id = auth.uid()), false)
$$;

create function is_business_member(bid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from business_memberships where business_id = bid and user_id = auth.uid() and is_active)
$$;

create function is_business_manager(bid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from business_memberships where business_id = bid and user_id = auth.uid()
                 and is_active and role in ('business_owner','business_manager'))
$$;

-- true only while status = active AND now() is inside [starts_at, expires_at)
create function business_has_access(bid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from businesses b
    join business_access_periods p on p.business_id = b.id
    where b.id = bid and b.status = 'active' and now() >= p.starts_at and now() < p.expires_at)
$$;

-- Atomic queue number generator. Server-side (service role) only.
create function next_queue_number(p_business uuid, p_service uuid, p_date date)
returns table (sequence_no int, queue_number text) language plpgsql security definer set search_path = public as $$
declare v_prefix text; v_seq int;
begin
  if not business_has_access(p_business) then raise exception 'BUSINESS_ACCESS_DENIED'; end if;
  select prefix into v_prefix from services where id = p_service and business_id = p_business and is_active and archived_at is null;
  if v_prefix is null then raise exception 'SERVICE_UNAVAILABLE'; end if;
  insert into queue_counters (business_id, service_id, queue_date, last_value) values (p_business, p_service, p_date, 1)
    on conflict (business_id, service_id, queue_date) do update set last_value = queue_counters.last_value + 1
    returning last_value into v_seq;
  return query select v_seq, v_prefix || '-' || lpad(v_seq::text, 3, '0');
end $$;
revoke all on function next_queue_number(uuid, uuid, date) from public, anon, authenticated;

-- ===== Row Level Security =====
do $$
declare t text;
begin
  foreach t in array array['profiles','businesses','business_memberships','business_appointments','appointment_availability',
    'business_access_periods','access_extension_requests','website_settings','business_settings','business_branding','services',
    'service_counters','counter_services','customer_registrations','queue_tickets','queue_counters','queue_events',
    'customer_portal_sessions','ticket_verification_records','notifications','password_reset_audit_logs','admin_audit_logs']
  loop execute format('alter table %I enable row level security', t); end loop;
end $$;

-- Super admin: full access everywhere
do $$
declare t text;
begin
  foreach t in array array['profiles','businesses','business_memberships','business_appointments','appointment_availability',
    'business_access_periods','access_extension_requests','website_settings','business_settings','business_branding','services',
    'service_counters','counter_services','customer_registrations','queue_tickets','queue_counters','queue_events',
    'customer_portal_sessions','ticket_verification_records','notifications','password_reset_audit_logs','admin_audit_logs']
  loop execute format('create policy %I on %I for all using (is_super_admin()) with check (is_super_admin())', t||'_sa', t); end loop;
end $$;

-- Tenant members: read own business rows
do $$
declare t text;
begin
  foreach t in array array['business_memberships','business_access_periods','access_extension_requests','business_settings',
    'business_branding','services','service_counters','counter_services','customer_registrations','queue_tickets','queue_events','ticket_verification_records']
  loop execute format('create policy %I on %I for select using (is_business_member(business_id))', t||'_member_read', t); end loop;
end $$;

-- Owners/managers: write config tables ONLY while the business has valid access
do $$
declare t text;
begin
  foreach t in array array['business_settings','business_branding','services','service_counters','counter_services']
  loop execute format('create policy %I on %I for all using (is_business_manager(business_id) and business_has_access(business_id))
    with check (is_business_manager(business_id) and business_has_access(business_id))', t||'_mgr_write', t); end loop;
end $$;

-- Staff may update ticket status only while access is valid
create policy queue_tickets_staff_update on queue_tickets for update
  using (is_business_member(business_id) and business_has_access(business_id))
  with check (is_business_member(business_id) and business_has_access(business_id));

create policy businesses_member_read on businesses for select using (is_business_member(id));
create policy profiles_self_read on profiles for select using (id = auth.uid());
create policy notifications_own_read on notifications for select
  using (recipient_user_id = auth.uid() or (audience = 'business' and business_id is not null and is_business_member(business_id)));
create policy notifications_own_update on notifications for update using (recipient_user_id = auth.uid());
create policy extension_owner_insert on access_extension_requests for insert with check (is_business_manager(business_id));

-- Public reads (non-sensitive)
create policy website_settings_public on website_settings for select using (true);
create policy availability_public on appointment_availability for select using (is_active);
-- customer_portal_sessions, queue_counters, audit logs: no member policies => server (service role) only.

-- ===== Realtime =====
alter publication supabase_realtime add table queue_tickets, notifications;
