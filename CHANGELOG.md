# Changelog

## Complete UI/UX enhancement (before Phase 7)
- New design system: white background, Primary #2563EB, Secondary Blue #3B82F6, Accent Purple #7C3AED, slate neutrals, rounded cards, soft shadows, blue gradient buttons. Light mode is the default; dark mode is now optional (toggle in the navbar and dashboard header, remembered on the device) instead of following the computer's setting.
- Shared public navigation and footer on every public page (Home, Features, How It Works, About, Book Appointment, Contact, Register Account, Login User Account); footer social icons appear only when real addresses are added in `src/lib/site.ts`.
- Redesigned pages: Homepage, Features, How It Works, About, Contact, Register Account, Login User Account, Book an Appointment, Super Admin Dashboard (overview with live statistics, queue activity chart, business status chart, recent appointments and recent activities) and the Business Owner Account Portal (same dashboard shell, white sidebar).
- Book an Appointment: visitors can preview and fill in the form without logging in. Clicking Request Appointment while signed out opens a centered "Sign in to Continue" dialog (portal on the page body, fixed full-screen overlay, scroll lock, Escape and backdrop close, keyboard focus trap). Nothing is submitted. The server still rejects signed-out booking calls and ignores any owner id sent by the browser.
- Booking draft: kept in this browser tab only (sessionStorage, never any password) and restored after login or registration; login and register links return to the booking page. Registration and login accept a `next=/book-appointment` return.
- Booking form keeps the Date From / Date To range picker with automatic duration, the operating-days choice (Weekdays only, Weekends only, Both; default Both) and the purpose counter. The meeting calendar and meeting date/time are NOT included, as requested.
- Honest content: product previews are labeled "Demo data"; About figures are labeled as goals; no testimonials; the Contact form validates but says clearly that online delivery is not connected yet (with an "Open in my email app" fallback); the map is a link to Google Maps; no "Continue with Google" button because Google sign-in is not set up.
- Registration safety fix: if the server key is missing or Supabase fails, registration shows a message instead of the generic error page, and logs the real reason.
- No new dependencies. No database migration. No new environment variables. Components are custom accessible Tailwind components (shadcn/ui and Recharts are not installed); charts are small SVG components.
- Not included: Phase 7. Illustrations are original vector art, not the photographs in the reference images.

## Phase 6.5 update: simpler booking (no meeting date or time)
- Booking form: removed the meeting calendar and the preferred appointment date and time. The page now has the requested dashboard access range (Date From / Date To), the purpose, and "Your Information". Duration is still calculated automatically (inclusive days).
- Removed the "Requested operating days" choice from the form. The value is still saved with every request (always "Weekdays and weekends") and still shown to the Super Admin and owner, so nothing else changes.
- Removed the meeting time everywhere: owner and admin lists and detail pages, notifications, summary box, and the admin Reschedule action. Appointment lists now show the submission time instead.
- The server no longer checks meeting slots. All other rules are unchanged: login required, rate limits, up to 3 pending requests, no overlapping open requests from the same owner, dates cannot be in the past.
- Login: an unverified email now shows a clear "not verified yet" message (the real error is also written to the server log).
- Database: migration `0007_remove_meeting_slot.sql` makes the meeting columns optional and limits the overlap guard to older requests that still have a slot. Existing appointments keep their old meeting values. The availability table and `get_booked_slots` function stay in the database, unused.
- Not changed: approval, access dates, notifications, owner portal, existing logins.

## Phase 6.5: Business Owner Account Portal (enhancement, not a numbered phase)
- Public navigation: **Login User Account** and **Register Account** (the old Login moved to the footer as "Queue Dashboard Login", which still works for existing credentials)
- `/account/register`: validation as you type, password strength meter, show/hide password, username availability check, Supabase Auth sign-up with email verification (when enabled in Supabase)
- `/account/login`: email or username, show/hide password, Remember session (unticked = session ends when the browser closes), forgot-password link, generic error messages, rate limiting
- Account Portal (`/account/...`, dark navy collapsible sidebar, header with bell and profile menu, support card, light and dark mode): Dashboard (welcome banner, four live statistics, Account Information, Queue Dashboard Access card, Recent Appointments, Quick Actions), Book an Appointment, My Appointments (+ details, cancel while open), Queue Dashboard Access, Access History, Request Extension, Notifications (mark all read), My Profile, Account Settings (change password), Logout
- **LOGIN TO QUEUE DASHBOARD** (dashboard card, access page, sidebar): `/account/go/queue-dashboard` checks on the server that the business is Active, then reuses the same login session. Registering never grants dashboard access.
- Booking now requires an account: `/book-appointment` and `/account/book` send visitors to log in first (and back afterwards); the server action rejects signed-out requests and takes the owner from the session, never from the browser
- Booking adds **Date From / Date To** (range picker, inclusive, automatic duration, weekdays and weekends selectable), **Requested operating days** (weekdays, weekends, both; default both) and a booking summary. Meeting date and time stay separate from the requested access period. Overlapping open requests from the same owner are blocked.
- Super Admin: Appointment Management shows registered owner, meeting, requested access, days and operating days; the review page separates "Requested access dates" from "Approved access dates", adds approval notes, owner account details and a rejection reason the owner can see; business page can modify approved periods; owners get in-app notifications on approve, reject and reschedule
- Existing Phase 1-6 accounts are untouched: approving a request for an owner who already has an account reuses that login (no new account, no new password); old appointments are linked to accounts by email
- Database: migration `0006_account_portal.sql` (profile fields, appointment owner and requested dates, owner read policy, column-limited profile editing, weekend availability, updated approval function, `modify_access_period`)
- Not yet: Phase 7 will enforce expiry automatically and block expired businesses inside `/dashboard` itself (today the portal checks status before sending owners there, and `/dashboard` still checks the role only). Reference image for the portal design was not attached, so the design follows the written description.
- Limitations: Supabase's built-in email sender is rate-limited (a few emails per hour) for verification mails; configure custom SMTP (for example Resend) in Supabase for real use. Weekend meeting slots default to 9:00 to 12:00 and can be edited in `appointment_availability`.

## Phase 6: Business Approval and Account Activation
- Appointment review page (`/admin/appointments/[id]`): Approve, Reschedule (real availability, no overlaps) and Reject, each with a confirmation step
- Approve creates, in one database transaction: the business, its first access period, default settings and branding, and the owner membership. If anything fails, the new login is removed so nothing is half-created.
- Owner login: a Supabase Auth account with no password; a one-time recovery token link (`/auth/callback?token_hash=...`) emailed with the template from the specification. No passwords are ever created, stored or emailed. If the owner already has an account (second business), it is reused and no new link is sent.
- Email through Resend (`RESEND_API_KEY`, `EMAIL_FROM`). If not configured, approval still succeeds and the screen shows the one-time link for you to send manually.
- Business page (`/admin/businesses/[id]`): edit details, add or extend access (history is kept as separate periods), suspend and reactivate, recent activity
- Dates: you enter the last day of access; the database stores an exclusive end (the start of the next day, Manila time). Tables now show "Last day".
- Audit logs written for approve, reject, reschedule, update, grant access, suspend and reactivate; in-app notification created for the business
- Database: migration `0005_approval.sql` (refresh_business_status, approve_appointment, grant_access, set_business_suspended; server-only)
- Not yet: automatic status changes when dates pass (Phase 7); resend setup link and password resets (Phase 14); reject/suspend notification emails
- Limitations: setup-link lifetime follows your Supabase setting (Authentication > Sessions/Email: OTP expiry, default 1 hour)

## Phase 5: Business Appointment Booking
- `/book-appointment` now saves real requests to Supabase (`business_appointments`) with a generated reference like `APT-20261201-A1B2C3`; success screen shows the reference. Booking does not activate an account.
- Availability comes from the database (`appointment_availability`, default Mon-Fri 9:00-12:00 and 1:00-4:00 PM in 30-minute slots). Already-booked times are disabled; fully booked days cannot be selected.
- No double booking: the server re-checks the slot, and the database overlap constraint is the final guard (two people can never hold the same time).
- Super Admin gets an in-app notification (bell and Notifications page) and the request appears in Appointment Management.
- Protections: server-side validation, per-IP rate limit (5 per hour), max 3 pending requests per email, hidden honeypot field, duplicate-click guard, no personal data exposed by the availability lookup.
- Fixed an omission from Phase 2.5: the form now includes the required Business Address field.
- Database: migration `0004_appointments.sql` (default availability, `get_booked_slots` function, email index). Run it once.
- Requires `SUPABASE_SERVICE_ROLE_KEY` (already added in Phase 3). Times use a fixed +08:00 offset (Philippines).
- Not yet: approve/reject/reschedule actions and confirmation emails (Phase 6), editing availability in the admin (later; edit the table in Supabase for now).

## Phase 4: Super Admin Dashboard
- Admin shell: collapsible sidebar (remembered), mobile drawer, sticky top bar with page search, notification bell with unread count, profile menu with sign out
- 12 sidebar pages under `/admin`; the sidebar matches the project specification
- Overview: 8 live statistics (businesses by status, pending appointments, active queue sessions, registered customers, tickets in the last 24 hours)
- Live, read-only tables with search, sorting, status filter and pagination: Appointments, Businesses, Account Activation & Expiration (with remaining days), Audit Logs; Notifications list
- Skeleton loading state, error boundary, friendly empty states, error panels for failed queries
- Placeholder pages (with planned features): Login Credentials (Phase 6), Password Resets (Phase 14), Queue Monitoring (Phase 12), Reports and Website Customization (Phase 15), System Settings (later)
- Dates stored in UTC, displayed in Asia/Manila
- Database changes: none. No Supabase migration is required (existing Super Admin RLS policies and grants are used).
- Not yet: creating/editing businesses, approve/reject/reschedule actions (Phase 6), mark-as-read for notifications. Tables load up to 500 rows and filter in the browser; server-side paging comes when data volume needs it.

## Phase 3: Authentication and Role-Based Access
- Working login (username or email + password) via Supabase Auth; one generic error for every failure (no account enumeration); best-effort rate limiting
- Roles: Super Admin (`profiles.is_super_admin`), Business Owner, Business Manager, Counter Employee (`business_memberships.role`)
- Protected areas `/admin`, `/dashboard`, `/employee` (placeholders; real tools in Phases 4, 8, 12): proxy check plus server-side `requireRole()` in every layout and page
- Role-based landing after login; `/unauthorized` page; sign out
- `/set-password` (used for first-time setup and resets), `/auth/callback` (fixed destinations only), `/forgot-password` (admin-assisted reset, per the project rules)
- Database: migration `0003_auth_profiles.sql` (auto-create profile for each new auth user + backfill). Manual script `supabase/bootstrap_super_admin.sql` creates the first Super Admin.
- New env var: `SUPABASE_SERVICE_ROLE_KEY` (server only), needed for username login
- Not yet: account activation/expiration enforcement (Phase 7), business-owner creation and setup emails (Phase 6), admin-initiated resets (Phase 14)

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
