import { DataTable } from "@/components/admin/DataTable";
import { ErrorPanel, PageHeading } from "@/components/admin/ui";
import { daysLeft, fmtDate, fmtLastDay } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Account Activation & Expiration" };

export default async function Page() {
  const { data, error } = await (await createClient()).from("business_access_periods")
    .select("starts_at, expires_at, businesses(name, status)").order("expires_at", { ascending: false }).limit(500);
  const now = new Date();
  const rows = (data ?? []).map((p) => {
    const b = Array.isArray(p.businesses) ? p.businesses[0] : p.businesses;
    const d = daysLeft(p.expires_at, now);
    return { business: b?.name ?? "-", status: b?.status ?? "-", activation: fmtDate(p.starts_at), _sort_activation: p.starts_at,
      expiration: fmtLastDay(p.expires_at), _sort_expiration: p.expires_at, remaining: d > 0 ? `${d} day${d === 1 ? "" : "s"}` : "Expired", _sort_remaining: d };
  });
  return (
    <>
      <PageHeading title="Account Activation & Expiration" subtitle="Access periods for each business. Access includes the whole last day and ends at the start of the next day." />
      {error && <ErrorPanel message={error.message} />}
      <DataTable filterKey="status" empty="No access periods yet. They are set when you approve a business."
        columns={[{ key: "business", label: "Business" }, { key: "status", label: "Status", badge: true }, { key: "activation", label: "Activation" },
          { key: "expiration", label: "Last day" }, { key: "remaining", label: "Remaining" }]} rows={rows} />
    </>
  );
}
