-- Phase 5: appointment booking support. Safe to run once; keeps existing data.

-- 1) Default availability (Mon-Fri, 9:00-12:00 and 13:00-16:00, 30-minute slots), only if none exists yet.
--    Edit later in Table Editor > appointment_availability (day_of_week: 0 = Sunday ... 6 = Saturday).
insert into appointment_availability (day_of_week, start_time, end_time, slot_minutes)
select d, w.s, w.e, 30
from generate_series(1, 5) as d,
     (values ('09:00'::time, '12:00'::time), ('13:00'::time, '16:00'::time)) as w(s, e)
where not exists (select 1 from appointment_availability);

-- 2) Public-safe view of taken times: returns ONLY start/end, never names or contact details.
create or replace function public.get_booked_slots(p_from timestamptz, p_to timestamptz)
returns table (slot_start timestamptz, slot_end timestamptz)
language sql stable security definer set search_path = public as $$
  select slot_start, slot_end from business_appointments
  where status in ('pending', 'approved', 'rescheduled') and slot_start >= p_from and slot_start < p_to
$$;
revoke all on function public.get_booked_slots(timestamptz, timestamptz) from public;
grant execute on function public.get_booked_slots(timestamptz, timestamptz) to anon, authenticated, service_role;

-- 3) Faster per-email pending-request check.
create index if not exists business_appointments_email_status_idx on business_appointments (email, status);
-- Overlap protection already exists from 0001 (no_overlapping_appointments), so two people can never hold the same time.
