"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { getSession, homeFor } from "@/lib/auth";
import { loginSchema, passwordSchema, registerSchema } from "@/lib/auth-schemas";
import { rateLimit } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/email";

export type AccState = { ok?: boolean; error?: string; message?: string } | undefined;
const GENERIC = "We could not sign you in. Check your details and try again.";
const ip = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
const str = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function checkUsername(username: string): Promise<{ available: boolean | null }> {
  const u = username.trim().toLowerCase();
  if (!/^[a-z0-9_.-]{3,40}$/.test(u) || !rateLimit(`uname:${await ip()}`, 30, 60_000)) return { available: null };
  try {
    const { data } = await createAdminClient().from("profiles").select("id").eq("username", u).maybeSingle();
    return { available: !data };
  } catch { return { available: null }; }
}

export async function registerAction(_p: AccState, f: FormData): Promise<AccState> {
  const parsed = registerSchema.safeParse({ fullName: str(f, "fullName"), email: str(f, "email"), phone: str(f, "phone"), username: str(f, "username"),
    businessName: str(f, "businessName"), businessType: str(f, "businessType"), password: str(f, "password"), confirm: str(f, "confirm") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (!rateLimit(`register:${await ip()}`, 5, 60 * 60_000)) return { error: "Too many sign-up attempts. Please try again later." };

  try {
    const { data: taken } = await createAdminClient().from("profiles").select("id").eq("username", d.username).maybeSingle();
    if (taken) return { error: "That username is already taken." };
  } catch (e) {
    console.error("Registration: username check failed:", (e as Error).message); // usually a missing SUPABASE_SERVICE_ROLE_KEY
    return { error: "Registration is temporarily unavailable. Please try again later or contact support." };
  }

  const next = f.get("next") === "/book-appointment" ? "/book-appointment" : "/account/dashboard";
  let data, error;
  try {
    ({ data, error } = await (await createClient()).auth.signUp({
      email: d.email, password: d.password,
      options: { emailRedirectTo: `${siteUrl()}/auth/callback?next=${next}`,
        data: { full_name: d.fullName, username: d.username, phone: d.phone, business_name: d.businessName, business_type: d.businessType } },
    }));
  } catch (e) {
    console.error("Registration: signUp threw:", (e as Error).message);
    return { error: "Registration is temporarily unavailable. Please try again later." };
  }
  if (error) {
    console.error("signUp failed:", error.code, error.status, error.message);
    if (error.code === "over_email_send_rate_limit" || /rate limit/i.test(error.message)) return { error: "Too many sign-up emails were sent just now. Please wait a while and try again." };
    if (error.code === "weak_password") return { error: "That password is too weak. Choose a longer one." };
    return { error: /already|registered/i.test(error.message) ? "An account with this email may already exist. Try logging in instead." : "We could not create your account. Try a different username or email." };
  }
  if (data.session) redirect(next); // email confirmation is off in Supabase
  return { ok: true, message: "Check your email and click the verification link to finish creating your account." };
}

export async function accountLoginAction(_p: AccState, f: FormData): Promise<AccState> {
  const parsed = loginSchema.safeParse({ identifier: f.get("identifier"), password: f.get("password") });
  if (!parsed.success) return { error: "Enter your email or username and your password." };
  const { identifier, password } = parsed.data;
  if (!rateLimit(`login:${await ip()}:${identifier.toLowerCase()}`, 5, 10 * 60_000) || !rateLimit(`login-ip:${await ip()}`, 30, 10 * 60_000))
    return { error: "Too many attempts. Please wait a few minutes and try again." };

  let email: string | null = identifier;
  if (!identifier.includes("@")) {
    email = null;
    try { email = (await createAdminClient().from("profiles").select("email").eq("username", identifier.toLowerCase()).maybeSingle()).data?.email ?? null; }
    catch (e) { console.error("Username lookup failed:", (e as Error).message); }
  }
  if (!email) return { error: GENERIC };

  // "Remember session" unticked: the cookie lives until the browser closes.
  const store = await cookies();
  if (f.get("remember")) store.delete("mq_session_only");
  else store.set("mq_session_only", "1", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });

  const { error } = await (await createClient()).auth.signInWithPassword({ email, password });
  if (error) {
    console.error("Sign-in failed:", error.code, error.message);
    // Supabase only reports this when the password was correct, so it does not reveal whether an account exists.
    if (error.code === "email_not_confirmed") return { error: "Your email address has not been verified yet. Open the verification email we sent you, or ask the administrator for help." };
    return { error: GENERIC };
  }
  const s = await getSession();
  const next = str(f, "next");
  if (s?.roles.includes("super_admin")) redirect("/admin");
  redirect(next === "/book-appointment" || /^\/account\/[a-z-]+(\/[0-9a-f-]{36})?$/.test(next) ? next : homeFor(s).startsWith("/account") ? homeFor(s) : "/account/dashboard");
}

export async function accountSignOutAction() {
  await (await createClient()).auth.signOut();
  redirect("/account/login");
}

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(120), phone: z.string().trim().regex(/^\+?[0-9][0-9\s()-]{6,18}$/, "Enter a valid contact number"),
  businessName: z.string().trim().max(120), businessType: z.string().trim().max(60),
});

export async function updateProfileAction(_p: AccState, f: FormData): Promise<AccState> {
  const s = await getSession();
  if (!s) redirect("/account/login");
  const v = profileSchema.safeParse({ fullName: str(f, "fullName"), phone: str(f, "phone"), businessName: str(f, "businessName"), businessType: str(f, "businessType") });
  if (!v.success) return { error: v.error.issues[0].message };
  // User-scoped client: Row Level Security and column grants limit this to the four editable fields.
  const { error } = await (await createClient()).from("profiles").update({ full_name: v.data.fullName, phone: v.data.phone,
    business_name: v.data.businessName || null, business_type: v.data.businessType || null }).eq("id", s.userId);
  if (error) return { error: "We could not save your profile." };
  revalidatePath("/account", "layout");
  return { ok: true, message: "Profile saved." };
}

export async function changePasswordAction(_p: AccState, f: FormData): Promise<AccState> {
  const s = await getSession();
  if (!s) redirect("/account/login");
  const v = passwordSchema.safeParse({ password: str(f, "password"), confirm: str(f, "confirm") });
  if (!v.success) return { error: v.error.issues[0].message };
  const { error } = await (await createClient()).auth.updateUser({ password: v.data.password });
  return error ? { error: "We could not change your password. Try a different one." } : { ok: true, message: "Password changed." };
}

export async function cancelAppointmentAction(_p: AccState, f: FormData): Promise<AccState> {
  const s = await getSession();
  if (!s) redirect("/account/login");
  const id = str(f, "appointmentId");
  const admin = createAdminClient();
  // The owner id comes from the session, so nobody can cancel someone else's request.
  const { data } = await admin.from("business_appointments").update({ status: "cancelled" }).eq("id", id).eq("owner_user_id", s.userId).in("status", ["pending", "rescheduled"]).select("reference, business_name").maybeSingle();
  if (!data) return { error: "This request can no longer be cancelled." };
  await admin.from("admin_audit_logs").insert({ actor_id: s.userId, action: "appointment_cancelled_by_owner", details: { reference: data.reference } });
  await admin.from("notifications").insert({ audience: "super_admin", title: "Appointment cancelled", body: `${data.business_name} cancelled request ${data.reference}.` });
  revalidatePath("/account", "layout"); revalidatePath("/admin", "layout");
  return { ok: true, message: "Request cancelled." };
}

export async function requestExtensionAction(_p: AccState, f: FormData): Promise<AccState> {
  const s = await getSession();
  if (!s) redirect("/account/login");
  const businessId = str(f, "businessId"), lastDate = str(f, "lastDate"), note = str(f, "message").trim().slice(0, 500);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastDate)) return { error: "Choose the date you want access extended to." };
  const m = s.memberships.find((x) => x.business_id === businessId && ["business_owner", "business_manager"].includes(x.role));
  if (!m) return { error: "You can only request an extension for your own business." };
  const sb = await createClient();
  const { count } = await sb.from("access_extension_requests").select("id", { count: "exact", head: true }).eq("business_id", businessId).eq("status", "pending");
  if ((count ?? 0) > 0) return { error: "You already have a pending extension request for this business." };
  const { error } = await sb.from("access_extension_requests").insert({ business_id: businessId, requested_by: s.userId, message: `Requested last day: ${lastDate}.${note ? ` ${note}` : ""}` });
  if (error) return { error: "We could not send your request." };
  await createAdminClient().from("notifications").insert({ audience: "super_admin", business_id: businessId, title: "Access extension request", body: `${m.businesses?.name ?? "A business"} asked to extend access to ${lastDate}.` });
  revalidatePath("/account/extension");
  return { ok: true, message: "Extension request sent. We will contact you." };
}

export async function markNotificationsRead() {
  const s = await getSession();
  if (!s) redirect("/account/login");
  await (await createClient()).from("notifications").update({ read_at: new Date().toISOString() }).eq("recipient_user_id", s.userId).is("read_at", null);
  revalidatePath("/account", "layout");
}
