import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/auth";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await requireRole(["counter_employee", "business_manager", "business_owner"]);
  return <AppShell session={session}>{children}</AppShell>;
}
