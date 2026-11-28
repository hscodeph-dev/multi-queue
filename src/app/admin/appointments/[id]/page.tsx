import Link from "next/link";
import { notFound } from "next/navigation";
import { ApproveForm, RejectForm } from "@/components/admin/AdminForms";
import { ErrorPanel, PageHeading } from "@/components/admin/ui";
import { slugify, usernameBase } from "@/lib/admin-utils";
import { addDays, daysInclusive, nowInTz, operatingLabel, type OperatingDays } from "@/lib/booking";
import { fmtDateTime, fmtDays, humanize } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { card, muted } from "@/lib/ui";

export const metadata = { title: "Review appointment" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const sb = await createClient();
  const { data: a, error } = await sb.from("business_appointments").select("*").eq("id", id).maybeSingle();
  if (error) return <ErrorPanel message={error.message} />;
  if (!a) notFound();

  const { data: owner } = a.owner_user_id ? await sb.from("profiles").select("full_name, username, email, phone").eq("id", a.owner_user_id).maybeSingle() : { data: null };
  const open = ["pending", "rescheduled"].includes(a.status) && !a.business_id;
  let base = "", slug = "";
  if (open) {
    const [names, slugs] = await Promise.all([
      sb.from("profiles").select("username").like("username", `${usernameBase(a.owner_name)}%`),
      sb.from("businesses").select("slug").like("slug", `${slugify(a.business_name)}%`),
    ]);
    const free = (b: string, used: (string | null)[]) => { let c = b, n = 2; while (used.includes(c)) c = `${b}${n++}`; return c; };
    base = free(usernameBase(a.owner_name), (names.data ?? []).map((x) => x.username));
    slug = free(slugify(a.business_name), (slugs.data ?? []).map((x) => x.slug));
  }
  const today = nowInTz().date;
  const startDefault = a.requested_start_date && a.requested_start_date > today ? a.requested_start_date : today;
  const lastDefault = a.requested_end_date && a.requested_end_date >= startDefault ? a.requested_end_date : addDays(startDefault, 30);
  const requested: [string, string][] = [["Requested access period", fmtDays(a.requested_start_date, a.requested_end_date)],
    ["Requested duration", a.requested_start_date && a.requested_end_date ? `${daysInclusive(a.requested_start_date, a.requested_end_date)} calendar days` : "-"],
    ["Requested operating days", operatingLabel[a.requested_operating_days as OperatingDays] ?? "-"]];
  const account: [string, string][] = owner ? [["Account name", owner.full_name], ["Username", owner.username ?? "-"], ["Account email", owner.email], ["Account phone", owner.phone ?? "-"]] : [["Account", "No registered account (booked before accounts existed)"]];
  const rows: [string, string][] = [["Reference", a.reference], ["Business", a.business_name], ["Owner", a.owner_name], ["Email", a.email], ["Contact", a.contact_number],
    ["Business type", a.business_type], ["Address", a.business_address], ["Purpose", a.purpose], ["Additional information", a.additional_info ?? "-"], ["Status", humanize(a.status)],
    ...(a.approval_notes ? [["Approval notes", a.approval_notes] as [string, string]] : []), ...(a.rejection_reason ? [["Rejection reason", a.rejection_reason] as [string, string]] : [])];

  return (
    <>
      <Link href="/admin/appointments" className="mb-4 inline-block text-sm text-primary hover:underline">Back to appointments</Link>
      <PageHeading title={a.business_name} subtitle={`Requested ${fmtDateTime(a.created_at)}`} />
      <dl className={`${card} grid gap-x-8 gap-y-3 sm:grid-cols-2`}>
        {rows.map(([k, v]) => <div key={k}><dt className={`text-sm ${muted}`}>{k}</dt><dd className="font-medium">{v}</dd></div>)}
      </dl>
      <h2 className="mb-2 mt-6 text-lg font-semibold">Requested access dates <span className="text-sm font-normal text-slate-500">(what the owner asked for)</span></h2>
      <dl className={`${card} grid gap-x-8 gap-y-3 sm:grid-cols-3`}>{requested.map(([k, v]) => <div key={k}><dt className={`text-sm ${muted}`}>{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
      <h2 className="mb-2 mt-6 text-lg font-semibold">Registered owner account</h2>
      <dl className={`${card} grid gap-x-8 gap-y-3 sm:grid-cols-2`}>{account.map(([k, v]) => <div key={k}><dt className={`text-sm ${muted}`}>{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
      {open ? (
        <div className="mt-6 grid gap-6">
          <ApproveForm appointmentId={a.id} username={base} slug={slug} startDate={startDefault} lastDate={lastDefault} hasAccount={!!owner} />
          <RejectForm appointmentId={a.id} />
        </div>
      ) : (
        <p className={`mt-6 ${muted}`}>This request is {humanize(a.status).toLowerCase()}. {a.business_id && <Link href={`/admin/businesses/${a.business_id}`} className="font-medium text-primary hover:underline">Open the business</Link>}</p>
      )}
    </>
  );
}
