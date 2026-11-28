import { z } from "zod";

/**
 * DEFAULT schedule used only to drive the Phase 2.5 interface.
 * Phase 5 replaces this with live data from `appointment_availability` and existing bookings.
 */
export const bookingConfig = {
  timezone: "Asia/Manila",
  workingDays: [1, 2, 3, 4, 5], // Mon-Fri
  windows: [["09:00", "12:00"], ["13:00", "16:00"]] as [string, string][],
  slotMinutes: 30,
  advanceDays: 60,
  minLeadMinutes: 60,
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
  date: z.string().min(1, "Select a date from the calendar"),
  time: z.string().min(1, "Select a time"),
  purpose: z.string().trim().min(5, "Tell us the reason for your appointment").max(500, "Maximum 500 characters"),
  info: z.string().max(500, "Maximum 500 characters"),
}).refine((v) => v.businessType !== "Other" || v.customType.length >= 2, {
  path: ["customType"], message: "Describe your business type",
});
export type BookingData = z.infer<typeof bookingSchema>;

export type SubmitResult =
  | { ok: true; reference: string }
  | { ok: false; code: "NOT_IMPLEMENTED" | "ERROR"; message: string };

/** Phase 5 replaces this body with the real server action. It never reports a fake success. */
export async function submitAppointment(_data: BookingData): Promise<SubmitResult> {
  return { ok: false, code: "NOT_IMPLEMENTED", message: "Appointment booking goes live in Phase 5. Your request was not sent." };
}

// ---- date helpers (all dates are YYYY-MM-DD strings in the business timezone) ----
export function nowInTz(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: bookingConfig.timezone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}
const utc = (d: string) => new Date(`${d}T00:00:00Z`);
export const weekday = (d: string) => utc(d).getUTCDay();
export function addDays(d: string, n: number) { const x = utc(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
export const formatLong = (d: string) => utc(d).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export function label(min: number) {
  const h = Math.floor(min / 60), m = min % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function slotsFor(date: string, now = new Date()) {
  const t = nowInTz(now);
  const out: { value: string; label: string; disabled: boolean }[] = [];
  for (const [a, b] of bookingConfig.windows)
    for (let m = toMin(a); m + bookingConfig.slotMinutes <= toMin(b); m += bookingConfig.slotMinutes)
      out.push({
        value: `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`,
        label: label(m),
        disabled: date < t.date || (date === t.date && m < t.minutes + bookingConfig.minLeadMinutes),
      });
  return out;
}

export function isBookableDate(date: string, now = new Date()) {
  const t = nowInTz(now);
  if (date < t.date || date > addDays(t.date, bookingConfig.advanceDays)) return false;
  if (!bookingConfig.workingDays.includes(weekday(date))) return false;
  return slotsFor(date, now).some((s) => !s.disabled);
}
