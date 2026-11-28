-- Phase 6: atomic approval, access periods, suspension. Called only by the server (service role).

-- Recomputes a business status from its access periods. A suspended business stays suspended.
create or replace function public.refresh_business_status(p_business uuid) returns business_status
language plpgsql security definer set search_path = public as $$
declare s business_status;
begin
  select status into s from businesses where id = p_business for update;
  if s is null then raise exception 'BUSINESS_NOT_FOUND'; end if;
  if s = 'suspended' then return s; end if;
  s := case
    when exists (select 1 from business_access_periods where business_id = p_business and now() >= starts_at and now() < expires_at) then 'active'::business_status
    when exists (select 1 from business_access_periods where business_id = p_business and starts_at > now()) then 'pending_activation'::business_status
    else 'expired'::business_status end;
  update businesses set status = s where id = p_business;
  return s;
end $$;

-- Approves an appointment: creates the business, its first access period, defaults and the owner membership in ONE transaction.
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
  update business_appointments set status = 'approved', business_id = b where id = p_appointment;
  insert into admin_audit_logs (actor_id, business_id, action, details)
  values (p_actor, b, 'appointment_approved', jsonb_build_object('reference', a.reference, 'starts_at', p_starts, 'expires_at', p_expires));
  insert into notifications (business_id, audience, title, body)
  values (b, 'business', 'Account approved', 'Your business account has been approved.');
  return b;
end $$;

-- Adds an access period (activation or extension) and refreshes the status.
create or replace function public.grant_access(p_business uuid, p_starts timestamptz, p_expires timestamptz, p_actor uuid)
returns business_status language plpgsql security definer set search_path = public as $$
declare s business_status;
begin
  if p_expires <= p_starts then raise exception 'INVALID_PERIOD'; end if;
  insert into business_access_periods (business_id, starts_at, expires_at, approved_by) values (p_business, p_starts, p_expires, p_actor);
  s := refresh_business_status(p_business);
  insert into admin_audit_logs (actor_id, business_id, action, details)
  values (p_actor, p_business, 'access_granted', jsonb_build_object('starts_at', p_starts, 'expires_at', p_expires));
  return s;
end $$;

create or replace function public.set_business_suspended(p_business uuid, p_suspend boolean, p_actor uuid)
returns business_status language plpgsql security definer set search_path = public as $$
declare s business_status;
begin
  if p_suspend then
    update businesses set status = 'suspended' where id = p_business;
    s := 'suspended';
  else
    update businesses set status = 'expired' where id = p_business and status = 'suspended';
    s := refresh_business_status(p_business);
  end if;
  insert into admin_audit_logs (actor_id, business_id, action) values (p_actor, p_business, case when p_suspend then 'business_suspended' else 'business_reactivated' end);
  return s;
end $$;

revoke all on function public.refresh_business_status(uuid), public.approve_appointment(uuid, uuid, text, timestamptz, timestamptz, uuid),
  public.grant_access(uuid, timestamptz, timestamptz, uuid), public.set_business_suspended(uuid, boolean, uuid) from public, anon, authenticated;
grant execute on function public.refresh_business_status(uuid), public.approve_appointment(uuid, uuid, text, timestamptz, timestamptz, uuid),
  public.grant_access(uuid, timestamptz, timestamptz, uuid), public.set_business_suspended(uuid, boolean, uuid) to service_role;
