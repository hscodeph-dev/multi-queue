-- Run ONCE, manually, after creating your admin user in Supabase:
-- Dashboard > Authentication > Users > Add user > Create new user (tick "Auto Confirm User").
-- Replace the email below with that user's email.
update public.profiles
set is_super_admin = true, username = 'superadmin', full_name = 'Super Admin'
where email = 'YOUR-ADMIN-EMAIL@example.com';
-- Confirm exactly one row changed:
select id, email, username, is_super_admin from public.profiles where is_super_admin;
