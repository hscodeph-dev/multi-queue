import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/auth";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await requireRole(["business_owner", "business_manager"]);
  return <AppShell session={session}>{children}</AppShell>;
}
