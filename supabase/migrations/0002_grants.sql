-- Fix: explicit table privileges for Supabase Data API roles. RLS still decides which rows are visible.
grant usage on schema public to anon, authenticated, service_role;

-- Server-only role: full access (bypasses RLS)
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Public (not logged in): only non-sensitive reads
grant select on website_settings, appointment_availability to anon;

-- Logged-in users: access is limited by the RLS policies in 0001
grant select, insert, update, delete on
  profiles, businesses, business_memberships, business_appointments, appointment_availability,
  business_access_periods, access_extension_requests, website_settings, business_settings,
  business_branding, services, service_counters, counter_services, customer_registrations,
  queue_tickets, queue_events, ticket_verification_records, notifications,
  password_reset_audit_logs, admin_audit_logs
to authenticated;
grant select on website_settings, appointment_availability to authenticated;
-- queue_counters and customer_portal_sessions: service_role only (no anon/authenticated access)

-- RLS policies call these helpers
grant execute on function is_super_admin(), is_business_member(uuid), is_business_manager(uuid), business_has_access(uuid) to anon, authenticated;
-- next_queue_number stays server-only
revoke all on function next_queue_number(uuid, uuid, date) from public, anon, authenticated;
grant execute on function next_queue_number(uuid, uuid, date) to service_role;

alter default privileges in schema public grant all on tables to service_role;
