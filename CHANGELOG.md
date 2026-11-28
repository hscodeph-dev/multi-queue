# Changelog

## Phase 2: Modern Public Website
- Pages: Home, Features, How It Works, About, Book Appointment (preview form), Contact (preview form), FAQ, Login (preview form), Privacy Policy, Terms and Conditions, 404 and error pages
- Shared header (sticky, mobile menu), footer, skip link, accessible forms and FAQ accordions
- Light/dark mode (follows device), brand colors as CSS variables for Phase 15 customization
- Upgraded to Next.js 16, React 19 latest, Zod 4: `npm audit` reports 0 vulnerabilities
- Database changes: none (no new migration)
- Not yet: Motion animations (CSS only), shadcn/ui, working forms (Phases 3, 5, 14), editable content (Phase 15)
- Placeholder contact details live in `src/lib/site.ts`; legal pages are templates needing legal review

## Phase 1
- Next.js scaffold, Supabase clients, `/api/health`
- Migration 0001 (schema, RLS, functions, realtime), 0002 (grants)
