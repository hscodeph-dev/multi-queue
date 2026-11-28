import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Role = "super_admin" | "business_owner" | "business_manager" | "counter_employee";
export const roleLabel: Record<Role, string> = {
  super_admin: "Super Admin", business_owner: "Business Owner", business_manager: "Business Manager", counter_employee: "Counter Employee",
};

type Membership = { business_id: string; role: Exclude<Role, "super_admin">; businesses: { name: string; slug: string; status: string } | null };
export type Session = {
  userId: string; email: string; fullName: string; username: string | null;
  phone: string | null; businessName: string | null; businessType: string | null;
  roles: Role[]; memberships: Membership[];
};

/** Reads the signed-in user from Supabase (validated server-side) plus profile and memberships. */
export async function getSession(): Promise<Session | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("full_name, username, email, is_super_admin, phone, business_name, business_type").eq("id", user.id).maybeSingle();
  const { data: rows } = await supabase.from("business_memberships")
    .select("business_id, role, businesses(name, slug, status)").eq("user_id", user.id).eq("is_active", true);
  const memberships = (rows ?? []).map((r) => ({
    ...r, businesses: Array.isArray(r.businesses) ? (r.businesses[0] ?? null) : r.businesses,
  })) as Membership[];
  const roles: Role[] = [...(profile?.is_super_admin ? (["super_admin"] as Role[]) : []), ...memberships.map((m) => m.role)];
  return {
    userId: user.id, email: user.email ?? profile?.email ?? "", fullName: profile?.full_name ?? user.email ?? "User",
    username: profile?.username ?? null, phone: profile?.phone ?? null, businessName: profile?.business_name ?? null,
    businessType: profile?.business_type ?? null, roles, memberships,
  };
}

export function homeFor(s: Session | null): string {
  if (!s) return "/login";
  if (s.roles.includes("super_admin")) return "/admin";
  if (s.roles.includes("business_owner") || s.roles.includes("business_manager")) return "/dashboard";
  if (s.roles.includes("counter_employee")) return "/employee";
  return "/account/dashboard"; // an account with no staff role is a portal-only owner
}

/** Guard for the Account Portal: any signed-in account; Super Admins use /admin instead. */
export async function requireAccount(): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/account/login");
  if (s.roles.includes("super_admin")) redirect("/admin");
  return s;
}

/** Server-side guard for layouts and actions. The proxy is only a first, optimistic check. */
export async function requireRole(allowed: Role[]): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/login");
  if (!s.roles.some((r) => allowed.includes(r))) redirect("/unauthorized");
  return s;
}
