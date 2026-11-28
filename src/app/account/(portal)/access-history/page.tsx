import { DataTable } from "@/components/admin/DataTable";
import { ErrorPanel, PageHeading } from "@/components/admin/ui";
import { requireAccount } from "@/lib/auth";
import { daysLeft, fmtDate, fmtLastDay } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Access History" };

export default async function Page() {
  await requireAccount();
  const { data, error } = await (await createClient()).from("business_access_periods").select("starts_at, expires_at, businesses(name)").order("starts_at", { ascending: false });
  const now = Date.now();
  const rows = (data ?? []).map((p) => {
    const b = (Array.isArray(p.businesses) ? p.businesses[0] : p.businesses) as { name: string } | null;
    const days = Math.round((Date.parse(p.expires_at) - Date.parse(p.starts_at)) / 86_400_000);
    return { business: b?.name ?? "-", from: fmtDate(p.starts_at), _sort_from: p.starts_at, last: fmtLastDay(p.expires_at), days,
      state: now >= Date.parse(p.expires_at) ? "expired" : now >= Date.parse(p.starts_at) ? "active" : "pending", left: daysLeft(p.expires_at) > 0 && now >= Date.parse(p.starts_at) ? `${daysLeft(p.expires_at)} days` : "-" };
  });
  return (
    <>
      <PageHeading title="Access History" subtitle="Every approved Queue Dashboard access period for your businesses." />
      {error && <ErrorPanel message={error.message} />}
      <DataTable filterKey="state" empty="No approved access periods yet. They appear here after your request is approved."
        columns={[{ key: "business", label: "Business" }, { key: "from", label: "Activation" }, { key: "last", label: "Last day" }, { key: "days", label: "Days" }, { key: "state", label: "State", badge: true }, { key: "left", label: "Remaining" }]} rows={rows} />
    </>
  );
}
