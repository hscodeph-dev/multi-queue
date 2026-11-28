-- Booking no longer asks for a meeting date and time. Old values are kept; new requests simply have none.
alter table business_appointments alter column slot_start drop not null;
alter table business_appointments alter column slot_end drop not null;

-- The overlap guard now applies only to older requests that still carry a meeting slot
-- (without this condition, rows with no slot would count as an unbounded range and collide with each other).
alter table business_appointments drop constraint if exists no_overlapping_appointments;
alter table business_appointments add constraint no_overlapping_appointments
  exclude using gist (tstzrange(slot_start, slot_end) with &&)
  where (slot_start is not null and status in ('pending', 'approved', 'rescheduled'));
