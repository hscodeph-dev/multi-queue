import { ComingSoon } from "@/components/admin/ui";

export const metadata = { title: "System Settings" };

export default function Page() {
  return <ComingSoon title="System Settings" phase="a later phase" planned={["Data retention rules", "Email sender settings", ]} />;
}
