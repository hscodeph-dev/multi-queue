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
