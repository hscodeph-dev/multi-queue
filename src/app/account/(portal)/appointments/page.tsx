import { DataTable } from "@/components/admin/DataTable";
import { ErrorPanel, PageHeading } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/format";
import { apptColumns, duration, opLabel, period, type Appt } from "@/lib/my-appointments";
import { requireAccount } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "My Appointments" };

export default async function Page() {
  await requireAccount();
  const { data, error } = await (await createClient()).from("business_appointments").select(apptColumns).order("created_at", { ascending: false });
  const rows = ((data ?? []) as Appt[]).map((a) => ({
    _href: `/account/appointments/${a.id}`, view: "View", reference: a.reference, business: a.business_name, access: period(a), _sort_access: a.requested_start_date ?? "", days: duration(a) ?? "-", operating: opLabel(a), status: a.status, submitted: fmtDateTime(a.created_at), _sort_submitted: a.created_at,
  }));
  return (
    <>
      <PageHeading title="My Appointments" subtitle="Track your requests. Open one to see details, approval information or a rejection reason." />
      {error && <ErrorPanel message={error.message} />}
      <DataTable filterKey="status" empty="You have not booked any appointments yet."
        columns={[{ key: "reference", label: "Reference" }, { key: "business", label: "Business" }, { key: "access", label: "Requested access" },
          { key: "days", label: "Days" }, { key: "operating", label: "Operating days" }, { key: "status", label: "Status", badge: true }, { key: "submitted", label: "Submitted" }, { key: "view", label: "", href: "_href" }]} rows={rows} />
    </>
  );
}
