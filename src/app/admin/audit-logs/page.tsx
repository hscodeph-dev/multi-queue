import { DataTable } from "@/components/admin/DataTable";
import { ErrorPanel, PageHeading } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Audit Logs" };

export default async function Page() {
  const { data, error } = await (await createClient()).from("admin_audit_logs")
    .select("created_at, action, details, profiles(full_name), businesses(name)").order("created_at", { ascending: false }).limit(500);
  const one = (v: unknown) => (Array.isArray(v) ? v[0] : v) as Record<string, string> | null | undefined;
  const rows = (data ?? []).map((l) => ({ when: fmtDateTime(l.created_at), _sort_when: l.created_at, actor: one(l.profiles)?.full_name ?? "System",
    action: l.action, business: one(l.businesses)?.name ?? "-", details: JSON.stringify(l.details ?? {}).slice(0, 90) }));
  return (
    <>
      <PageHeading title="Audit Logs" subtitle="A record of important administrative actions." />
      {error && <ErrorPanel message={error.message} />}
      <DataTable empty="No administrative actions have been recorded yet."
        columns={[{ key: "when", label: "When" }, { key: "actor", label: "Actor" }, { key: "action", label: "Action" }, { key: "business", label: "Business" }, { key: "details", label: "Details" }]} rows={rows} />
    </>
  );
}
