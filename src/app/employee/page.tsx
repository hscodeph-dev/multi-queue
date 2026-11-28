import { Placeholder } from "@/components/Placeholder";
import { requireRole } from "@/lib/auth";

export const metadata = { title: "Employee Dashboard" };

export default async function Page() {
  const session = await requireRole(["counter_employee", "business_manager", "business_owner"]);
  return <Placeholder session={session} title="Employee Dashboard" phase="Phase 12" />;
}
