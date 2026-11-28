// Dates are stored in UTC and always displayed in the business timezone (Asia/Manila for the platform).
const TZ = "Asia/Manila";
export const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { timeZone: TZ, year: "numeric", month: "short", day: "numeric" }) : "-";
export const fmtDateTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("en-US", { timeZone: TZ, year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "-";
/** Whole days until `iso` (expiration is exclusive, so 0 or less means no access). */
export const daysLeft = (iso: string, now = new Date()) => Math.ceil((new Date(iso).getTime() - now.getTime()) / 86_400_000);
export const humanize = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
/** Access runs up to (not including) `expires_at`, so the last day of access is the day before that instant ends. */
export const fmtLastDay = (iso?: string | null) => (iso ? fmtDate(new Date(new Date(iso).getTime() - 1).toISOString()) : "-");
/** "Dec 1, 2026 to Dec 31, 2026" from two YYYY-MM-DD dates (inclusive). */
export const fmtDays = (from?: string | null, to?: string | null) => (from && to ? `${fmtDate(`${from}T12:00:00+08:00`)} to ${fmtDate(`${to}T12:00:00+08:00`)}` : "-");
/** YYYY-MM-DD of an instant in Manila time (for date inputs). */
export const ymd = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });
