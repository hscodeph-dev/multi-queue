# Changelog

## Phase 2.5: Book an Appointment redesign (enhancement, not a numbered phase)
- Rebuilt `/book-appointment` from the reference design: calendar + purpose card (left), information form (right), gradient header and button, feature highlights, light/dark mode, single-column mobile layout
- Functional calendar: opens on the real current month (business timezone Asia/Manila), month navigation limited to a 60-day window, past dates and weekends disabled, dots on selectable days
- Time slots update per date, clear when the date changes, and today's past slots are disabled
- React Hook Form + Zod validation (email, phone, 500-character purpose with live counter, "Other" business type with custom entry); searchable business-type dropdown
- Submit calls `submitAppointment()` in `src/lib/booking.ts`, which currently returns "not implemented" and shows a clear notice. No booking is saved or claimed. Phase 5 replaces that one function.
- Added dependencies: react-hook-form, @hookform/resolvers
- Database changes: none. No Supabase migration is required.
- Limitations: schedule comes from `bookingConfig` (Mon to Fri, 9:00 to 12:00 and 1:00 to 4:00 PM, 30-minute slots), not from the database; booked-slot and overlap checks arrive in Phase 5. shadcn/ui is not installed; components are custom Tailwind.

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
