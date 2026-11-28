import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { CancelForm } from "@/components/account/AccountForms";
import { PageHeading } from "@/components/admin/ui";
import { requireAccount } from "@/lib/auth";
import { fmtDateTime, humanize } from "@/lib/format";
import { apptColumns, duration, opLabel, period, type Appt } from "@/lib/my-appointments";
import { createClient } from "@/lib/supabase/server";
import { card, muted } from "@/lib/ui";

export const metadata = { title: "Appointment details" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAccount();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data } = await (await createClient()).from("business_appointments").select(`${apptColumns}, additional_info`).eq("id", id).maybeSingle(); // RLS: only your own
  if (!data) notFound();
  const a = data as unknown as Appt & { additional_info: string | null };
  const rows: [string, string][] = [["Reference", a.reference], ["Business", a.business_name], ["Purpose", a.purpose], ["Additional information", a.additional_info ?? "-"],
    ["Requested access period", period(a)], ["Requested duration", duration(a) ? `${duration(a)} calendar days` : "-"], ["Requested operating days", opLabel(a)], ["Submitted", fmtDateTime(a.created_at)]];
  return (
    <>
      <Link href="/account/appointments" className="mb-4 inline-block text-sm text-primary hover:underline">Back to my appointments</Link>
      <PageHeading title={a.business_name} subtitle={`Reference ${a.reference}`} />
      <div className="space-y-5">
        <div className={`${card} flex items-center gap-3`}><span className={muted}>Status</span><Badge value={a.status} /></div>
        {a.status === "rejected" && <div className={card}><p className="font-semibold">Reason</p><p className={`mt-1 ${muted}`}>{a.rejection_reason || "No reason was provided."}</p></div>}
        {a.status === "approved" && <div className={card}><p className="font-semibold">Approved</p><p className={`mt-1 ${muted}`}>{a.approval_notes || "Your request was approved."} See <Link href="/account/queue-access" className="text-primary hover:underline">Queue Dashboard Access</Link> for the approved dates.</p></div>}
        <dl className={`${card} grid gap-x-8 gap-y-3 sm:grid-cols-2`}>{rows.map(([k, v]) => <div key={k}><dt className={`text-sm ${muted}`}>{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
        {["pending", "rescheduled"].includes(a.status) && <div className={card}><p className={`mb-3 text-sm ${muted}`}>Status is {humanize(a.status).toLowerCase()}. You can cancel while it is still open.</p><CancelForm appointmentId={a.id} /></div>}
      </div>
    </>
  );
}
