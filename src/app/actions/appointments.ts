"use server";
import { randomBytes } from "crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { fmtDays } from "@/lib/format";
import { bookingSchema, nowInTz, type BookingData, type SubmitResult } from "@/lib/booking";

const fail = (message: string, code: "ERROR" | "AUTH" = "ERROR"): SubmitResult => ({ ok: false, code, message });

export async function createAppointment(input: BookingData & { website?: string }): Promise<SubmitResult> {
  // Only signed-in accounts may book. The owner is taken from the session, never from the browser.
  const session = await getSession();
  if (!session) return fail("Please log in or create an account before booking an appointment.", "AUTH");
  if (session.roles.includes("super_admin")) return fail("Administrator accounts cannot book appointments.");
  if (input.website) return fail("We could not send your request. Please try again."); // honeypot
  const parsed = bookingSchema.safeParse({ ...input, email: session.email, operatingDays: input.operatingDays ?? "both" });
  if (!parsed.success) return fail("Please check your details and try again.");
  const d = parsed.data;

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`book:${session.userId}`, 5, 60 * 60_000) || !rateLimit(`book-ip:${ip}`, 20, 60 * 60_000)) return fail("Too many requests. Please try again later.");

  try {
    const admin = createAdminClient();
    const today = nowInTz().date;
    if (d.dateFrom < today) return fail("Date From cannot be in the past.");

    const { count: pending } = await admin.from("business_appointments").select("id", { count: "exact", head: true }).eq("owner_user_id", session.userId).eq("status", "pending");
    if ((pending ?? 0) >= 3) return fail("You already have several pending requests. We will contact you soon.");
    const { count: overlap } = await admin.from("business_appointments").select("id", { count: "exact", head: true })
      .eq("owner_user_id", session.userId).in("status", ["pending", "rescheduled"]).lte("requested_start_date", d.dateTo).gte("requested_end_date", d.dateFrom);
    if (overlap) return fail("You already have an open request covering some of these dates. Cancel it first or choose different dates.");

    const row = {
      owner_user_id: session.userId, business_name: d.businessName, owner_name: d.ownerName, email: session.email.toLowerCase(), contact_number: d.phone,
      business_type: d.businessType === "Other" ? d.customType : d.businessType, business_address: d.businessAddress, purpose: d.purpose,
      additional_info: d.info.trim() || null, requested_start_date: d.dateFrom, requested_end_date: d.dateTo, requested_operating_days: d.operatingDays,
    };

    let reference = "";
    for (let attempt = 0; attempt < 3; attempt++) {
      reference = `APT-${today.replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`;
      const { error } = await admin.from("business_appointments").insert({ ...row, reference });
      if (!error) break;
      if (error.code !== "23505" || attempt === 2) throw error; // 23505 = reference collision, retry
    }

    const { error: nErr } = await admin.from("notifications").insert({
      audience: "super_admin", title: "New appointment request",
      body: `${d.businessName} (${d.ownerName}) requested dashboard access ${fmtDays(d.dateFrom, d.dateTo)}. Reference ${reference}.`,
    });
    if (nErr) console.error("Notification failed:", nErr.message);
    return { ok: true, reference };
  } catch (e) {
    console.error("createAppointment failed:", (e as Error).message);
    return fail("We could not save your request right now. Please try again in a few minutes.");
  }
}
