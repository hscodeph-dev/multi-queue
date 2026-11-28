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
