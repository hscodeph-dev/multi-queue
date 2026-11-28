import { daysInclusive, operatingLabel, type OperatingDays } from "@/lib/booking";
import { fmtDateTime, fmtDays } from "@/lib/format";

export type Appt = {
  id: string; reference: string; business_name: string; purpose: string; status: string; created_at: string;
  requested_start_date: string | null; requested_end_date: string | null; requested_operating_days: OperatingDays; rejection_reason?: string | null; approval_notes?: string | null;
};
export const apptColumns = "id, reference, business_name, purpose, status, created_at, requested_start_date, requested_end_date, requested_operating_days, rejection_reason, approval_notes";
export const duration = (a: Appt) => (a.requested_start_date && a.requested_end_date ? daysInclusive(a.requested_start_date, a.requested_end_date) : null);
export const period = (a: Appt) => fmtDays(a.requested_start_date, a.requested_end_date);
export const submitted = (a: Appt) => fmtDateTime(a.created_at);
export const opLabel = (a: Appt) => operatingLabel[a.requested_operating_days] ?? "-";
