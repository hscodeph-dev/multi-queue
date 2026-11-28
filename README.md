# Multi-Queue Management System
Multi-tenant queue management (Next.js + Supabase). **Current: Phase 6 of 16 (plus the 6.5 account portal enhancement)** (business approval and activation).

## Requirements
Node.js 20+ LTS, Git, a Supabase project.

## Local setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Supabase values.
3. Run `supabase/migrations/0001_core_schema.sql` in the Supabase SQL Editor.
4. `npm run dev` then open http://localhost:3000 and http://localhost:3000/api/health
