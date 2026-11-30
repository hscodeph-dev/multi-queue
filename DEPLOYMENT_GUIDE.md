# Deployment Guide (Phase 1)
## Supabase
1. supabase.com > New project > pick a region near the Philippines (e.g. Singapore). Save the database password somewhere safe.
2. Project Settings > API: copy **Project URL** and the **publishable (anon) key**.
3. SQL Editor > New query > paste `supabase/migrations/0001_core_schema.sql` > Run.
4. Table Editor: confirm tables exist and show the RLS badge.
## Environment variables
Local: `.env.local`. Vercel: Project > Settings > Environment Variables. `SUPABASE_SERVICE_ROLE_KEY` is server-only; add it later when needed (Phase 5+).
## GitHub
```
git init
git add .
git commit -m "Phase 1"
git branch -M main
git remote add origin https://github.com/YOUR-USER/multi-queue.git
git push -u origin main
```
## Vercel
vercel.com > Add New > Project > import the repo > Framework: Next.js > add the env vars > Deploy. Open `/api/health` on the live URL.
## Later phases
Extract the new ZIP over a backup of your project, keep `.env.local`, run only the NEW migration files, commit, push to the same repo; Vercel redeploys automatically.

## Phase 3 additions
1. Supabase SQL Editor: run `supabase/migrations/0003_auth_profiles.sql`.
2. Create the first admin: Authentication > Users > Add user > Create new user (tick Auto Confirm User). Then edit and run `supabase/bootstrap_super_admin.sql`.
3. Add `SUPABASE_SERVICE_ROLE_KEY` (Project Settings > API Keys > secret / service_role) to `.env.local` and to Vercel. Server only: never add NEXT_PUBLIC_ to it.
4. Authentication > URL Configuration: Site URL = your site address; add Redirect URLs `http://localhost:3000/**` and `https://multi-queue.vercel.app/**`.

## Phase 6 additions
1. Supabase SQL Editor: run `supabase/migrations/0005_approval.sql` once.
2. Email (optional while testing): create a free account at resend.com, create an API key, add `RESEND_API_KEY` (and optionally `EMAIL_FROM`) to `.env.local` and Vercel. Without a verified domain, Resend only delivers to your own account email. Without a key the app shows the setup link instead.
3. Set `NEXT_PUBLIC_SITE_URL` to the address owners will open (http://localhost:3000 for local tests, your live address in production). Setup links are built from it.

## Phase 6.5 additions
1. Back up first: Supabase > Database > Backups (or export). The migration only adds columns and policies and keeps all rows.
2. SQL Editor: run `supabase/migrations/0006_account_portal.sql` once.
3. Email verification: Authentication > Sign In / Providers > Email > "Confirm email". ON = new owners must click the emailed link (set up custom SMTP, for example Resend, because the built-in sender is limited to a few emails per hour). OFF = owners sign in immediately (easiest for testing).
4. Authentication > URL Configuration: keep `http://localhost:3000/**` and your live address in Redirect URLs (the verification link returns to `/auth/callback`).
5. No new environment variables.

## Booking update (migration 0007)
1. Optional backup first (Database > Backups).
2. SQL Editor: run `supabase/migrations/0007_remove_meeting_slot.sql` once. It must be run before using the new booking form, otherwise saving a request fails because the meeting columns are still required.
3. No new environment variables.

## UI/UX enhancement
No Supabase migration is required and there are no new environment variables. Extract the ZIP over a backup of your project, keep `.env.local`, delete any files that the new version removed (see the list in CHANGELOG), run `npm install` and `npm run dev`, then push to the same GitHub repository.
