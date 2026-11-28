import { DataTable } from "@/components/admin/DataTable";
import { ErrorPanel, PageHeading } from "@/components/admin/ui";
import { daysInclusive, operatingLabel, type OperatingDays } from "@/lib/booking";
import { fmtDateTime, fmtDays } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Appointment Management" };

export default async function Page() {
  const { data, error } = await (await createClient()).from("business_appointments")
    .select("id, reference, business_name, owner_name, status, created_at, requested_start_date, requested_end_date, requested_operating_days, profiles(full_name)").order("created_at", { ascending: false }).limit(500);
  const rows = (data ?? []).map((a) => ({ _href: `/admin/appointments/${a.id}`, review: "Review", reference: a.reference, owner: ((Array.isArray(a.profiles) ? a.profiles[0] : a.profiles) as { full_name: string } | null)?.full_name ?? a.owner_name, business: a.business_name,
    submitted: fmtDateTime(a.created_at), _sort_submitted: a.created_at, access: fmtDays(a.requested_start_date, a.requested_end_date), _sort_access: a.requested_start_date ?? "",
    days: a.requested_start_date && a.requested_end_date ? daysInclusive(a.requested_start_date, a.requested_end_date) : "-", operating: operatingLabel[a.requested_operating_days as OperatingDays] ?? "-", status: a.status }));
  return (
    <>
      <PageHeading title="Appointment Management" subtitle="Requests from business owners. Open a request to approve, reject or reschedule it." />
      {error && <ErrorPanel message={error.message} />}
      <DataTable filterKey="status" empty="No appointment requests yet. They will appear here once booking opens in Phase 5."
        columns={[{ key: "reference", label: "Reference" }, { key: "owner", label: "Registered owner" }, { key: "business", label: "Business" }, { key: "access", label: "Requested access" }, { key: "days", label: "Days" }, { key: "operating", label: "Operating days" }, { key: "status", label: "Status", badge: true }, { key: "submitted", label: "Submitted" }, { key: "review", label: "", href: "_href" }]} rows={rows} />
    </>
  );
}
