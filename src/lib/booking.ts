import { z } from "zod";

export const policy = {
  timezone: "Asia/Manila",
  utcOffset: "+08:00", // Philippines has no daylight saving time
};

export const businessTypes = [
  "Dental Clinic", "Medical Clinic", "Clinic", "Barber Shop", "Salon", "Government Office",
  "Service Center", "Retail Store", "Restaurant", "Other",
];

export const bookingSchema = z.object({
  businessName: z.string().trim().min(2, "Enter your business name").max(120),
  ownerName: z.string().trim().min(2, "Enter the owner's complete name").max(120),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  phone: z.string().trim().regex(/^\+?[0-9][0-9\s()-]{6,18}$/, "Enter a valid contact number"),
  businessType: z.string().min(1, "Select a business type"),
  customType: z.string().trim().max(60),
  businessAddress: z.string().trim().min(5, "Enter your business address").max(250),
  purpose: z.string().trim().min(5, "Tell us the reason for your appointment").max(500, "Maximum 500 characters"),
  info: z.string().max(500, "Maximum 500 characters"),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select Date From"),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select Date To"),
  operatingDays: z.enum(["weekdays", "weekends", "both"]), // not shown in the form; always "both"
}).refine((v) => v.businessType !== "Other" || v.customType.length >= 2, {
  path: ["customType"], message: "Describe your business type",
}).refine((v) => v.dateTo >= v.dateFrom, { path: ["dateTo"], message: "Date To cannot be before Date From" })
  .refine((v) => daysInclusive(v.dateFrom, v.dateTo) <= 366, { path: ["dateTo"], message: "Choose a period of up to 366 days" });
export type BookingData = z.infer<typeof bookingSchema>;

export type SubmitResult =
  | { ok: true; reference: string }
  | { ok: false; code: "ERROR" | "AUTH"; message: string };

// ---- date helpers (dates are YYYY-MM-DD strings in the business timezone) ----
export function nowInTz(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: policy.timezone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}
const utc = (d: string) => new Date(`${d}T00:00:00Z`);
export const weekday = (d: string) => utc(d).getUTCDay();
export function addDays(d: string, n: number) { const x = utc(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
export const formatLong = (d: string) => utc(d).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

/** Inclusive number of calendar days between two dates (Dec 1 to Dec 31 = 31). */
export const daysInclusive = (from: string, to: string) => Math.round((utc(to).getTime() - utc(from).getTime()) / 86_400_000) + 1;
export type OperatingDays = "weekdays" | "weekends" | "both";
export const operatingLabel: Record<OperatingDays, string> = { weekdays: "Weekdays only", weekends: "Weekends only", both: "Weekdays and weekends" };
/** How many days in the range match the chosen operating days. */
export function operatingDaysIn(from: string, to: string, mode: OperatingDays) {
  let n = 0;
  for (let d = from, i = 0; d <= to && i < 800; d = addDays(d, 1), i++) { const w = weekday(d), weekend = w === 0 || w === 6; if (mode === "both" || (mode === "weekends") === weekend) n++; }
  return n;
}
