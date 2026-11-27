# Changelog
## Phase 1
- Next.js 15 (App Router) + TypeScript + Tailwind scaffold
- Supabase browser/server/admin client helpers, /api/health connectivity check
- Migration 0002: explicit table grants (fixes "permission denied" on new Supabase projects)
- Migration 0001: 22 tables, enums, tenant-safe composite FKs, access helper functions, atomic queue-number function, RLS policies, realtime
- Schema refinements: `employees` merged into `business_memberships`; `business_appointments` has an overlap-prevention constraint
- Not included yet (later phases): shadcn/ui, Motion, Recharts, forms, Storage buckets
