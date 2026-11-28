import { Placeholder } from "@/components/Placeholder";
import { requireRole } from "@/lib/auth";

export const metadata = { title: "Business Dashboard" };

export default async function Page() {
  const session = await requireRole(["business_owner", "business_manager"]);
  return <Placeholder session={session} title="Business Dashboard" phase="Phase 8" />;
}
