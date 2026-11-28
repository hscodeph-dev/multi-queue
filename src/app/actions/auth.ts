"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { getSession, homeFor } from "@/lib/auth";
import { loginSchema, passwordSchema } from "@/lib/auth-schemas";
import { rateLimit } from "@/lib/rate-limit";

export type FormState = { error?: string } | undefined;
// One message for every failure: no hint whether the account exists.
const GENERIC = "We could not sign you in. Check your details and try again.";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ identifier: formData.get("identifier"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your username or email and your password." };
  const { identifier, password } = parsed.data;

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`login:${ip}:${identifier.toLowerCase()}`, 5, 10 * 60_000) || !rateLimit(`login-ip:${ip}`, 30, 10 * 60_000))
    return { error: "Too many attempts. Please wait a few minutes and try again." };

  let email: string | null = identifier;
  if (!identifier.includes("@")) {
    // Username login: map the username to its email on the server only.
    email = null;
    try {
      const { data } = await createAdminClient().from("profiles").select("email").eq("username", identifier.toLowerCase()).maybeSingle();
      email = data?.email ?? null;
    } catch (e) { console.error("Username lookup failed:", (e as Error).message); }
  }
  if (!email) return { error: GENERIC };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: GENERIC };
  redirect(homeFor(await getSession()));
}

export async function setPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "This link has expired. Ask your administrator for a new one." };
  const parsed = passwordSchema.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "We could not save your password. Try a different one." };
  redirect(homeFor(await getSession()));
}

export async function signOutAction() {
  await (await createClient()).auth.signOut();
  redirect("/login");
}
