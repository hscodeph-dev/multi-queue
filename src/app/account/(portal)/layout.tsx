import { AccountShell } from "@/components/account/AccountShell";
import { requireAccount } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const s = await requireAccount();
  const { count } = await (await createClient()).from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
  const role = s.roles.includes("business_owner") ? "Business Owner" : s.roles.includes("business_manager") ? "Business Manager" : s.roles.includes("counter_employee") ? "Counter Employee" : "Account Holder";
  return <AccountShell name={s.fullName} email={s.email} role={role} unread={count ?? 0}>{children}</AccountShell>;
}
