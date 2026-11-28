import { DataTable } from "@/components/admin/DataTable";
import { ErrorPanel, PageHeading } from "@/components/admin/ui";
import { fmtDate, fmtLastDay } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Business Management" };

export default async function Page() {
  const { data, error } = await (await createClient()).from("businesses")
    .select("id, name, owner_name, email, status, created_at, business_access_periods(starts_at, expires_at)").order("created_at", { ascending: false }).limit(500);
  const rows = (data ?? []).map((b) => {
    const p = [...(b.business_access_periods ?? [])].sort((x, y) => y.starts_at.localeCompare(x.starts_at))[0];
    return { _href: `/admin/businesses/${b.id}`, manage: "Manage", business: b.name, owner: b.owner_name, email: b.email, status: b.status,
      activation: p ? fmtDate(p.starts_at) : "Not set", _sort_activation: p?.starts_at ?? "",
      expiration: p ? fmtLastDay(p.expires_at) : "Not set", _sort_expiration: p?.expires_at ?? "",
      created: fmtDate(b.created_at), _sort_created: b.created_at };
  });
  return (
    <>
      <PageHeading title="Business Management" subtitle="Every business on the platform. Businesses are created by approving an appointment." />
      {error && <ErrorPanel message={error.message} />}
      <DataTable filterKey="status" empty="No businesses yet. They are created when you approve an appointment (Phase 6)."
        columns={[{ key: "business", label: "Business" }, { key: "owner", label: "Owner" }, { key: "email", label: "Email" }, { key: "status", label: "Status", badge: true },
          { key: "activation", label: "Activation" }, { key: "expiration", label: "Last day" }, { key: "created", label: "Created" }, { key: "manage", label: "", href: "_href" }]} rows={rows} />
    </>
  );
}
