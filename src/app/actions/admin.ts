"use server";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { approveSchema, businessSchema, endExclusive, periodSchema, startOf } from "@/lib/admin-utils";
import { approvalEmail, sendEmail, siteUrl } from "@/lib/email";
import { fmtDate, fmtLastDay, humanize } from "@/lib/format";

export type ActionState = { ok?: boolean; error?: string; message?: string; link?: string } | undefined;
const bad = (error: string): ActionState => ({ error });
const str = (f: FormData, k: string) => String(f.get(k) ?? "");
const refresh = (...p: string[]) => p.forEach((x) => revalidatePath(x));

export async function approveAppointment(_p: ActionState, f: FormData): Promise<ActionState> {
  const me = await requireRole(["super_admin"]);
  const v = approveSchema.safeParse({ appointmentId: str(f, "appointmentId"), username: str(f, "username"), slug: str(f, "slug"), startDate: str(f, "startDate"), lastDate: str(f, "lastDate") });
  if (!v.success) return bad(v.error.issues[0].message);
  const { appointmentId, username, slug, startDate, lastDate } = v.data;
  const starts = startOf(startDate), expires = endExclusive(lastDate);
  if (expires <= starts) return bad("The last day must be on or after the activation date.");

  const admin = createAdminClient();
  const { data: appt } = await admin.from("business_appointments").select("business_name, owner_name, email, status, business_id, owner_user_id").eq("id", appointmentId).maybeSingle();
  if (!appt) return bad("Appointment not found.");
  if (!["pending", "rescheduled"].includes(appt.status) || appt.business_id) return bad("This appointment has already been handled.");

  const { data: slugTaken } = await admin.from("businesses").select("id").eq("slug", slug).maybeSingle();
  if (slugTaken) return bad("That web address is already used by another business.");
  // The owner normally registered an account before booking: reuse that identity (no new login, no new password).
  const byId = appt.owner_user_id ? await admin.from("profiles").select("id, username").eq("id", appt.owner_user_id).maybeSingle() : null;
  const { data: existing } = byId?.data ? byId : await admin.from("profiles").select("id, username").eq("email", appt.email).maybeSingle();
  if (!existing && !username) return bad("Enter a username for the new login.");
  if (!existing) {
    const { data: nameTaken } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
    if (nameTaken) return bad("That username is already taken.");
  }

  // 1) Auth account (or reuse the owner's existing account) and a one-time setup token.
  let ownerId = existing?.id as string | undefined, created = false, setupLink: string | null = null;
  if (!ownerId) {
    const { data, error } = await admin.auth.admin.createUser({ email: appt.email, email_confirm: true, user_metadata: { full_name: appt.owner_name, username } });
    if (error || !data.user) { console.error("createUser:", error?.message); return bad("Could not create the login account. Check the email address and try again."); }
    ownerId = data.user.id; created = true;
    const { data: link, error: lErr } = await admin.auth.admin.generateLink({ type: "recovery", email: appt.email });
    if (lErr || !link?.properties?.hashed_token) { await admin.auth.admin.deleteUser(ownerId); return bad("Could not create the password setup link. Nothing was changed."); }
    setupLink = `${siteUrl()}/auth/callback?token_hash=${link.properties.hashed_token}&type=recovery`;
  }

  // 2) All database changes in one transaction.
  const { data: businessId, error } = await admin.rpc("approve_appointment", { p_appointment: appointmentId, p_owner: ownerId, p_slug: slug, p_starts: starts.toISOString(), p_expires: expires.toISOString(), p_actor: me.userId });
  if (error || !businessId) {
    if (created) await admin.auth.admin.deleteUser(ownerId!); // undo the new login so nothing is half-created
    console.error("approve_appointment:", error?.message);
    return bad(error?.message.includes("APPOINTMENT_NOT_OPEN") ? "This appointment has already been handled." : "Approval failed and nothing was saved. Please try again.");
  }

  const notes = str(f, "notes").trim().slice(0, 500);
  if (notes) await admin.from("business_appointments").update({ approval_notes: notes }).eq("id", appointmentId);

  // 3) Email the owner.
  const { data: biz } = await admin.from("businesses").select("status").eq("id", businessId).single();
  const mail = approvalEmail({ ownerName: appt.owner_name, businessName: appt.business_name, username: existing?.username ?? username, email: appt.email,
    activation: fmtDate(starts.toISOString()), lastDay: fmtLastDay(expires.toISOString()), status: humanize(biz?.status ?? "pending_activation"), setupLink });
  const sent = await sendEmail({ to: appt.email, ...mail });
  refresh("/admin", "/admin/appointments", "/admin/businesses", "/admin/access", `/admin/appointments/${appointmentId}`);
  if (sent.ok) return { ok: true, message: `Approved. Login instructions were emailed to ${appt.email}.` };
  return { ok: true, message: `Approved, but the email was not sent (${sent.skipped ? "email is not configured yet" : sent.error}).${setupLink ? " Send this one-time link to the owner yourself, and treat it like a password:" : ""}`, link: setupLink ?? undefined };
}

export async function rejectAppointment(_p: ActionState, f: FormData): Promise<ActionState> {
  const me = await requireRole(["super_admin"]);
  const id = str(f, "appointmentId"), reason = str(f, "reason").slice(0, 300);
  const admin = createAdminClient();
  const { data, error } = await admin.from("business_appointments").update({ status: "rejected", rejection_reason: reason || null }).eq("id", id).in("status", ["pending", "rescheduled"]).select("reference, owner_user_id").maybeSingle();
  if (error || !data) return bad("This appointment could not be rejected. It may already be handled.");
  await admin.from("admin_audit_logs").insert({ actor_id: me.userId, action: "appointment_rejected", details: { reference: data.reference, reason } });
  if (data.owner_user_id) await admin.from("notifications").insert({ audience: "business", recipient_user_id: data.owner_user_id, title: "Appointment request not approved", body: reason || `Request ${data.reference} was not approved.` });
  refresh("/admin", "/admin/appointments", `/admin/appointments/${id}`);
  return { ok: true, message: "Appointment rejected." };
}

export async function updateBusiness(_p: ActionState, f: FormData): Promise<ActionState> {
  const me = await requireRole(["super_admin"]);
  const v = businessSchema.safeParse({ businessId: str(f, "businessId"), name: str(f, "name"), contactNumber: str(f, "contactNumber"), businessType: str(f, "businessType"), address: str(f, "address") });
  if (!v.success) return bad("Check the business details and try again.");
  const { businessId, name, contactNumber, businessType, address } = v.data;
  const admin = createAdminClient();
  const { error } = await admin.from("businesses").update({ name, contact_number: contactNumber || null, business_type: businessType, address }).eq("id", businessId);
  if (error) return bad("Could not save the changes.");
  await admin.from("admin_audit_logs").insert({ actor_id: me.userId, business_id: businessId, action: "business_updated" });
  refresh("/admin/businesses", `/admin/businesses/${businessId}`);
  return { ok: true, message: "Business details saved." };
}

export async function grantAccess(_p: ActionState, f: FormData): Promise<ActionState> {
  const me = await requireRole(["super_admin"]);
  const businessId = str(f, "businessId");
  const v = periodSchema.safeParse({ startDate: str(f, "startDate"), lastDate: str(f, "lastDate") });
  if (!v.success) return bad("Choose valid dates.");
  const starts = startOf(v.data.startDate), expires = endExclusive(v.data.lastDate);
  if (expires <= starts) return bad("The last day must be on or after the start date.");
  const { error } = await createAdminClient().rpc("grant_access", { p_business: businessId, p_starts: starts.toISOString(), p_expires: expires.toISOString(), p_actor: me.userId });
  if (error) return bad("Could not add the access period.");
  refresh("/admin", "/admin/businesses", "/admin/access", `/admin/businesses/${businessId}`);
  return { ok: true, message: "Access period added." };
}

export async function setSuspended(_p: ActionState, f: FormData): Promise<ActionState> {
  const me = await requireRole(["super_admin"]);
  const businessId = str(f, "businessId"), suspend = str(f, "suspend") === "1";
  const { error } = await createAdminClient().rpc("set_business_suspended", { p_business: businessId, p_suspend: suspend, p_actor: me.userId });
  if (error) return bad("Could not change the account status.");
  refresh("/admin", "/admin/businesses", `/admin/businesses/${businessId}`);
  return { ok: true, message: suspend ? "Business suspended. Operations are blocked." : "Business reactivated." };
}

export async function modifyAccessPeriod(_p: ActionState, f: FormData): Promise<ActionState> {
  const me = await requireRole(["super_admin"]);
  const periodId = str(f, "periodId"), businessId = str(f, "businessId");
  const v = periodSchema.safeParse({ startDate: str(f, "startDate"), lastDate: str(f, "lastDate") });
  if (!v.success) return bad("Choose valid dates.");
  const starts = startOf(v.data.startDate), expires = endExclusive(v.data.lastDate);
  if (expires <= starts) return bad("The last day must be on or after the start date.");
  const { error } = await createAdminClient().rpc("modify_access_period", { p_period: periodId, p_starts: starts.toISOString(), p_expires: expires.toISOString(), p_actor: me.userId });
  if (error) return bad("Could not change the approved dates.");
  refresh("/admin", "/admin/businesses", "/admin/access", `/admin/businesses/${businessId}`);
  return { ok: true, message: "Approved dates updated." };
}
