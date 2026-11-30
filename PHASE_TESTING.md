# Testing
## Phase 1 (verified by you)
Migrations 0001/0002, local and live `/api/health`, GitHub push, Vercel deploy: Passed.

## Phase 2
| Test | Status |
|---|---|
| `npm install`, type check, `npm run build` (Next 16) | Passed (build environment) |
| `npm audit` | Passed: 0 vulnerabilities |
| All 10 pages return HTTP 200, unknown URL returns 404 (production server) | Passed (build environment) |
| Visual check, navigation, mobile menu, dark mode in a real browser | Not Tested (please check) |
| Keyboard navigation and screen reader review | Not Tested |
| Live Vercel deployment | Not Tested |
Known limitations: forms are previews (disabled); contact details are placeholders; no Motion library yet.

## Phase 2.5 (Book an Appointment)
| Test | Status |
|---|---|
| Type check and production build | Passed (build environment) |
| All routes return 200 on production server | Passed (build environment) |
| Date logic: weekends, past dates, dates beyond 60 days disabled; weekdays enabled | Passed (script) |
| Slot logic: today's past slots disabled, 12 slots per day | Passed (script) |
| Validation: bad email, bad phone, 501-character purpose, "Other" without custom type rejected | Passed (script) |
| Calendar shows real current month; month navigation in a browser | Not Tested |
| Date highlight, time dropdown updates, counter, loading state in a browser | Not Tested |
| Duplicate-submit prevention (button disabled while sending) | Not Tested |
| Real booking submission | Not Tested (Phase 5, not implemented) |
| Mobile, tablet, desktop layout; light/dark mode; match to reference | Not Tested |

## Phase 3 (Authentication)
| Test | Status |
|---|---|
| Type check and production build (Next 16, proxy) | Passed (build environment) |
| Signed-out visits to /admin, /dashboard, /employee redirect to /login | Passed (production server) |
| /auth/callback with no or bad code redirects to /login?error=link | Passed |
| Password rules and login input validation | Passed (script) |
| Rate limiter blocks the 6th attempt in a window | Passed (script) |
| Real login with email, login with username, role redirects | Not Tested (needs your Supabase) |
| Wrong password shows the generic error | Not Tested |
| Business-role user cannot open /admin; Super Admin cannot open /dashboard | Not Tested |
| Set-password with a real link; sign out | Not Tested |

## Phase 4 (Super Admin Dashboard)
| Test | Status |
|---|---|
| Type check and production build | Passed (build environment) |
| All 12 admin routes redirect to /login when signed out | Passed (production server) |
| Date helpers (Manila display, remaining days, humanize) | Passed (script) |
| Admin pages render with your real data; statistics show 0 on an empty database | Not Tested (needs your Supabase) |
| Sidebar collapse, mobile drawer, search box, profile menu, sign out | Not Tested (browser) |
| Table search, sort, filter, pagination with sample rows | Not Tested |
| Business-role user blocked from /admin | Not Tested |

## Phase 5 (Appointment Booking)
| Test | Status |
|---|---|
| Type check and production build | Passed (build environment) |
| Slot generation, booked-slot and fully-booked-day handling, weekends, 60-day window, after-hours today | Passed (script) |
| Manila time conversion (Tue 10:00 = 02:00 UTC) | Passed (script) |
| Validation including required Business Address | Passed (script) |
| Booking saves a row, shows a reference, notifies the admin | Not Tested (needs your Supabase and migration 0004) |
| Same time cannot be booked twice (overlap constraint) | Not Tested |
| Booked time appears disabled for the next visitor | Not Tested |
| Rate limit, honeypot, 3-pending-per-email limit | Not Tested |
| Appointment appears in /admin/appointments; bell count rises | Not Tested |

## Phase 6 (Approval and Activation)
| Test | Status |
|---|---|
| Type check and production build | Passed (build environment) |
| Migrations 0001 to 0005 apply cleanly on PostgreSQL 16 (Supabase auth/roles stubbed) | Passed |
| approve_appointment: creates business, period, membership, audit, notification; status active | Passed (PostgreSQL 16) |
| Approving twice is rejected (APPOINTMENT_NOT_OPEN); overlapping slot blocked; invalid period rejected | Passed (PostgreSQL 16) |
| Suspend blocks access; reactivate restores; future period gives pending_activation | Passed (PostgreSQL 16) |
| Anonymous role cannot read appointments or call approval functions; can read availability | Passed (PostgreSQL 16) |
| Username/slug suggestions, date conversion, input validation, email escaping | Passed (script) |
| Admin routes and callback redirect correctly when signed out | Passed |
| Real approval through the app, Auth account creation, setup link, owner login | Not Tested (needs your Supabase) |
| Email delivery through Resend | Not Tested |
| Reschedule, reject, edit, extend, suspend buttons in the browser | Not Tested |

## Phase 6.5 (Account Portal)
| Test | Status |
|---|---|
| Type check and production build (all portal routes compile) | Passed (build environment) |
| Migrations 0001 to 0006 on a fresh PostgreSQL 16 | Passed |
| Upgrade: 0006 on a database holding Phase 6 data keeps owner, business, membership and access period; backfills profile and links old bookings | Passed (PostgreSQL 16) |
| Registration trigger copies phone, business name and type | Passed (PostgreSQL 16) |
| Owner sees only own appointments; other user sees none; direct insert, status change and cross-user profile edit blocked | Passed (PostgreSQL 16) |
| Owner cannot make themselves Super Admin or change email (permission denied) | Passed (PostgreSQL 16) |
| Approve for an existing account reuses it; notification addressed to the owner; mark as read works | Passed (PostgreSQL 16) |
| Modify approved dates; anonymous cannot call it; range and operating-day constraints | Passed (PostgreSQL 16) |
| Date range: duration (Dec 1 to Dec 31 = 31 days), weekday/weekend counts, invalid ranges | Passed (script) |
| Registration validation (username, email, phone, password rules, mismatch) | Passed (script) |
| Signed-out visits to /account/*, /book-appointment and the dashboard hand-off redirect to account login | Passed (production server) |
| Public navigation shows Login User Account and Register Account | Passed |
| Real registration, email verification, login by email and by username, Remember session | Not Tested (needs your Supabase) |
| Authenticated booking with Date From/To, appointment tracking, cancel | Not Tested |
| Super Admin approval reusing an existing account; modify approved dates | Not Tested |
| Queue Dashboard hand-off for active, pending, expired and suspended states | Not Tested |
| Existing Phase 1-6 owner logs in with unchanged credentials | Not Tested |
| Mobile layout and dark mode | Not Tested |

## Phase 6.5 update (booking without meeting time)
| Test | Status |
|---|---|
| Type check and production build | Passed (build environment) |
| Migrations 0001 to 0007 on a fresh PostgreSQL 16 (22 tables, no errors) | Passed |
| 0006 and 0007 on a database holding Phase 6 data: old appointments keep their meeting slot | Passed (PostgreSQL 16) |
| Several requests with no meeting slot can exist at once; older overlapping slots are still blocked | Passed (PostgreSQL 16) |
| Approving a request that has no meeting slot | Passed (PostgreSQL 16) |
| Booking validation works without a meeting date or time; invalid and missing ranges rejected | Passed (script) |
| Signed-out visits to booking and the portal redirect to login | Passed (production server) |
| Booking form in a browser: no calendar or time field, range picker works, request saves | Not Tested |
| Admin and owner lists show the Submitted column; Reschedule is gone | Not Tested |
| Unverified-email login message | Not Tested |

## UI/UX enhancement (tested in a real headless browser against the production build)
| Test | Status |
|---|---|
| Production build and type check | Passed |
| Homepage, Features, How It Works, About, Contact, Register, Login, Book Appointment render | Passed |
| Visual review against references: Homepage, Booking page, Modal, Register, Login, Contact | Passed (reviewed; Contact overlap found and fixed) |
| Visual review: Features, How It Works, About | Not Tested (rendered and overflow-checked only) |
| White background by default; dark mode off until chosen | Passed |
| No horizontal scrolling on every public page at 320, 375 and 768 px | Passed (after fixing the booking title at 320 px) |
| Visitor can preview and use the booking form without redirect | Passed |
| Unauthenticated Request Appointment opens the dialog and sends no request | Passed |
| Dialog centered horizontally and vertically at 320, 375, 768, 1024, 1440 (0 px offset, page scrolled) | Passed |
| Dialog stays centered when the page is scrolled; background scroll locked | Passed |
| Dialog on mobile fits the screen (288x554 at 320x640) | Passed |
| Close button, Escape key and backdrop close the dialog; scroll unlocked | Passed |
| Login, Register and Queue Dashboard links point to the right routes | Passed |
| Draft kept while the dialog opens and closes, and restored after leaving to log in and returning; contains no password | Passed |
| Date range selection and duration; weekday/weekend operating-day choices | Passed |
| Direct unauthenticated call to the booking server action is rejected (code AUTH), also with a forged owner id | Passed |
| Direct unauthenticated call to an admin server action redirects to login | Passed |
| Signed-out visits to /admin, /dashboard, /employee, /account/* redirect to login | Passed |
| Super Admin dashboard and Account Portal with real data | Not Tested (need a signed-in session on your Supabase) |
| Authenticated booking submission and appearance in My Appointments | Not Tested |
| Login and registration with your Supabase | Not Tested |
| Dark mode appearance across pages | Not Tested |
| Existing Phase 1-6.5 features with real data | Not Tested |
