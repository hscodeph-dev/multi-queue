import { z } from "zod";
import { addDays, policy } from "@/lib/booking";

const plain = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
export const slugify = (s: string) => { const v = plain(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60); return v.length >= 3 ? v : `${v}-biz`.replace(/^-/, "biz"); };
export const usernameBase = (s: string) => { const v = plain(s).replace(/[^a-z0-9]/g, "").slice(0, 30); return v.length >= 3 ? v : `${v}user`; };
/** Midnight at the start of a local (Manila) date, as an exact instant. */
export const startOf = (date: string) => new Date(`${date}T00:00:00${policy.utcOffset}`);
/** Exclusive end: access includes the whole last day. */
export const endExclusive = (lastDate: string) => startOf(addDays(lastDate, 1));
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date");
export const periodSchema = z.object({ startDate: date, lastDate: date });
export const approveSchema = periodSchema.extend({
  appointmentId: z.string().uuid(),
  username: z.string().trim().toLowerCase().regex(/^([a-z0-9_.-]{3,40})?$/, "Username: 3 to 40 letters, numbers, dots, dashes or underscores"),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{3,60}$/, "Web address: 3 to 60 letters, numbers or dashes"),
});
export const businessSchema = z.object({
  businessId: z.string().uuid(),
  name: z.string().trim().min(2).max(120), contactNumber: z.string().trim().max(30),
  businessType: z.string().trim().min(2).max(60), address: z.string().trim().min(5).max(250),
});
