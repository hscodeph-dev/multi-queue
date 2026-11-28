import { Activity, Building2, CalendarClock, CheckCircle2, Clock, PauseCircle, Users, XCircle } from "lucide-react";
import { PageHeading, StatCard, ErrorPanel } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import { card, muted } from "@/lib/ui";

export const metadata = { title: "Super Admin Dashboard" };

export default async function Overview() {
  const sb = await createClient();
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const head = { count: "exact" as const, head: true };
  const [biz, appts, live, regs, day] = await Promise.all([
    sb.from("businesses").select("status"),
    sb.from("business_appointments").select("id", head).eq("status", "pending"),
    sb.from("queue_tickets").select("id", head).in("status", ["waiting", "called", "serving"]),
    sb.from("customer_registrations").select("id", head),
    sb.from("queue_tickets").select("id", head).gte("created_at", since),
  ]);
  const err = [biz, appts, live, regs, day].find((r) => r.error)?.error?.message;
  const by = (s: string) => (biz.data ?? []).filter((b) => b.status === s).length;

  return (
    <>
      <PageHeading title="Dashboard Overview" subtitle="A live summary of every business on the platform." />
      {err && <ErrorPanel message={err} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Businesses" value={biz.data?.length ?? 0} icon={Building2} />
        <StatCard label="Active Businesses" value={by("active")} icon={CheckCircle2} />
        <StatCard label="Expired Businesses" value={by("expired")} icon={XCircle} />
        <StatCard label="Suspended Businesses" value={by("suspended")} icon={PauseCircle} />
        <StatCard label="Pending Appointments" value={appts.count ?? 0} icon={CalendarClock} />
        <StatCard label="Active Queue Sessions" value={live.count ?? 0} icon={Clock} hint="Waiting, called or being served now" />
        <StatCard label="Total Registered Customers" value={regs.count ?? 0} icon={Users} />
        <StatCard label="Platform Queue Activity" value={day.count ?? 0} icon={Activity} hint="Tickets created in the last 24 hours" />
      </div>
      {(biz.data?.length ?? 0) === 0 && !err && (
        <div className={`${card} mt-6`}>
          <p className="font-medium">No businesses yet</p>
          <p className={`mt-1 text-sm ${muted}`}>Businesses appear here after an appointment is approved. Appointment booking opens in Phase 5 and account creation in Phase 6.</p>
        </div>
      )}
    </>
  );
}
