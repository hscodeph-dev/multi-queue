import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessForm, BusinessForm, PeriodEditor, SuspendForm } from "@/components/admin/AdminForms";
import { ErrorPanel, PageHeading } from "@/components/admin/ui";
import { addDays, nowInTz } from "@/lib/booking";
import { daysLeft, fmtDate, humanize, ymd } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { card, muted } from "@/lib/ui";

export const metadata = { title: "Manage business" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const sb = await createClient();
  const [{ data: b, error }, { data: periods }, { data: logs }] = await Promise.all([
    sb.from("businesses").select("*").eq("id", id).maybeSingle(),
    sb.from("business_access_periods").select("id, starts_at, expires_at").eq("business_id", id).order("starts_at", { ascending: false }),
    sb.from("admin_audit_logs").select("created_at, action").eq("business_id", id).order("created_at", { ascending: false }).limit(10),
  ]);
  if (error) return <ErrorPanel message={error.message} />;
  if (!b) notFound();

  const today = nowInTz().date, latest = periods?.[0];
  const left = latest ? daysLeft(latest.expires_at) : 0;
  return (
    <>
      <Link href="/admin/businesses" className="mb-4 inline-block text-sm text-primary hover:underline">Back to businesses</Link>
      <PageHeading title={b.name} subtitle={`Status: ${humanize(b.status)} - Registration page: /q/${b.slug}`} />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="xl:col-span-2"><BusinessForm businessId={b.id} name={b.name} contactNumber={b.contact_number ?? ""} businessType={b.business_type ?? ""} address={b.address ?? ""} /></div>
        <AccessForm businessId={b.id} startDate={today} lastDate={addDays(today, 30)} />
        <SuspendForm businessId={b.id} suspended={b.status === "suspended"} />
        <section className={card}>
          <h2 className="text-lg font-semibold">Access history</h2>
          {latest && <p className={`mt-1 text-sm ${muted}`}>{left > 0 ? `${left} day${left === 1 ? "" : "s"} remaining on the latest period.` : "No access remaining."}</p>}
          <p className={`mt-1 text-xs ${muted}`}>Approved dates. Edit a period to modify them.</p>
          <div className="mt-3 space-y-3">
            {(periods ?? []).map((p) => <PeriodEditor key={p.id} businessId={b.id} periodId={p.id} startDate={ymd(p.starts_at)} lastDate={ymd(new Date(Date.parse(p.expires_at) - 1).toISOString())} />)}
            {(periods ?? []).length === 0 && <p className={`text-sm ${muted}`}>No access periods yet.</p>}
          </div>
        </section>
        <section className={card}>
          <h2 className="text-lg font-semibold">Recent activity</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(logs ?? []).map((l) => <li key={l.created_at + l.action}>{humanize(l.action)} <span className={muted}>({fmtDate(l.created_at)})</span></li>)}
            {(logs ?? []).length === 0 && <li className={muted}>Nothing recorded yet.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
