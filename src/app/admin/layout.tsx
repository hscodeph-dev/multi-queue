import { AdminShell } from "@/components/admin/AdminShell";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await requireRole(["super_admin"]);
  const sb = await createClient();
  const { count } = await sb.from("notifications").select("id", { count: "exact", head: true }).eq("audience", "super_admin").is("read_at", null);
  return <AdminShell name={session.fullName} email={session.email} unread={count ?? 0}>{children}</AdminShell>;
}
