import Link from "next/link";
import { Activity, ArrowRight, BarChart3, Building2, CalendarClock, CalendarDays, CheckCircle2, Clock, KeyRound, PauseCircle, Settings, Users, XCircle } from "lucide-react";
import { Badge } from "@/components/Badge";
import { DonutChart, LineChart } from "@/components/admin/charts";
import { ErrorPanel, StatCard } from "@/components/admin/ui";
import { addDays, formatLong, nowInTz } from "@/lib/booking";
import { fmtDateTime, humanize, timeAgo, ymd } from "@/lib/format";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { card, muted } from "@/lib/ui";

export const metadata = { title: "Super Admin Dashboard" };

const actionIcon = (a: string) => a.includes("appointment") ? CalendarDays : a.includes("access") || a.includes("suspend") || a.includes("react") ? KeyRound : a.includes("business") ? Building2 : Settings;

export default async function Overview() {
  const s = await requireRole(["super_admin"]);
  const sb = await createClient();
  const today = nowInTz().date, days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const since7 = new Date(`${days[0]}T00:00:00+08:00`).toISOString(), since24 = new Date(Date.now() - 86_400_000).toISOString();
  const monthStart = new Date(`${today.slice(0, 7)}-01T00:00:00+08:00`).toISOString();
  const head = { count: "exact" as const, head: true };
  const [biz, appts, live, regs, day, week, recent, logs] = await Promise.all([
    sb.from("businesses").select("status, created_at"),
    sb.from("business_appointments").select("id", head).eq("status", "pending"),
    sb.from("queue_tickets").select("id", head).in("status", ["waiting", "called", "serving"]),
    sb.from("customer_registrations").select("id", head),
    sb.from("queue_tickets").select("id", head).gte("created_at", since24),
    sb.from("queue_tickets").select("created_at").gte("created_at", since7).limit(10000),
    sb.from("business_appointments").select("id, business_name, owner_name, status, created_at").order("created_at", { ascending: false }).limit(5),
    sb.from("admin_audit_logs").select("created_at, action, businesses(name), profiles(full_name)").order("created_at", { ascending: false }).limit(5),
  ]);
  const err = [biz, appts, live, regs, day, week, recent, logs].find((r) => r.error)?.error?.message;
  const list = biz.data ?? [], total = list.length, by = (st: string) => list.filter((b) => b.status === st).length;
  const pct = (n: number) => (total ? `${Math.round((n / total) * 100)}% of total` : "0% of total");
  const thisMonth = list.filter((b) => b.created_at >= monthStart).length;
  const perDay = days.map((d) => ({ label: new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }), value: (week.data ?? []).filter((t) => ymd(t.created_at) === d).length }));
  const status = [{ label: "Active", value: by("active"), color: "#16A34A" }, { label: "Suspended", value: by("suspended"), color: "#F59E0B" }, { label: "Expired", value: by("expired"), color: "#EF4444" }, { label: "Pending", value: by("pending_activation"), color: "#94A3B8" }];
  const one = (v: unknown) => (Array.isArray(v) ? v[0] : v) as Record<string, string> | null | undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold tracking-tight">Welcome back, <span className="text-primary">{s.fullName || "Super Admin"}</span>!</h1><p className={`mt-1 ${muted}`}>Here&apos;s a live summary of every business on the platform.</p></div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-2 dark:border-slate-700"><CalendarDays className="text-primary" aria-hidden /><div className="text-sm"><p className="font-semibold">{formatLong(today)}</p><p className={muted}>Have a productive day!</p></div></div>
      </div>
      {err && <ErrorPanel message={err} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard tone="blue" label="Total Businesses" value={total} icon={Building2} hint={`+${thisMonth} this month`} />
        <StatCard tone="green" label="Active Businesses" value={by("active")} icon={CheckCircle2} hint={pct(by("active"))} />
        <StatCard tone="red" label="Expired Businesses" value={by("expired")} icon={XCircle} hint={pct(by("expired"))} />
        <StatCard tone="orange" label="Suspended Businesses" value={by("suspended")} icon={PauseCircle} hint={pct(by("suspended"))} />
        <StatCard tone="purple" label="Pending Appointments" value={appts.count ?? 0} icon={CalendarClock} hint={appts.count ? "Awaiting your review" : "No pending requests"} />
        <StatCard tone="cyan" label="Active Queue Sessions" value={live.count ?? 0} icon={Users} hint="Waiting, called or being served" />
        <StatCard tone="pink" label="Total Registered Customers" value={regs.count ?? 0} icon={Users} hint="All time" />
        <StatCard tone="indigo" label="Platform Queue Activity" value={day.count ?? 0} icon={Activity} hint="Tickets created in the last 24 hours" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className={card} aria-labelledby="qa"><div className="mb-3 flex items-start justify-between gap-3"><div className="flex items-center gap-3"><BarChart3 className="text-primary" aria-hidden /><div><h2 id="qa" className="font-bold">Queue Activity</h2><p className={`text-sm ${muted}`}>Tickets created per day across all businesses</p></div></div>
          <span className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700">{perDay[0].label} - {perDay[6].label}</span></div>
          <LineChart data={perDay} />{(week.data ?? []).length === 0 && <p className={`text-center text-sm ${muted}`}>No queue activity in the last 7 days.</p>}</section>
        <section className={card} aria-labelledby="bs"><div className="mb-3 flex items-center gap-3"><Building2 className="text-primary" aria-hidden /><div><h2 id="bs" className="font-bold">Business Status</h2><p className={`text-sm ${muted}`}>Current status distribution</p></div></div>
          <div className="flex flex-wrap items-center justify-center gap-6"><DonutChart segments={status} total={total} />
            <ul className="space-y-2 text-sm">{status.map((st) => <li key={st.label} className="flex items-center gap-3"><span className="h-3 w-3 rounded-full" style={{ background: st.color }} /><span className="w-20">{st.label}</span><span className="w-5 font-semibold">{st.value}</span><span className={muted}>{total ? Math.round((st.value / total) * 100) : 0}%</span></li>)}</ul></div></section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className={card} aria-labelledby="ra"><div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-3"><CalendarClock className="text-primary" aria-hidden /><div><h2 id="ra" className="font-bold">Recent Appointments</h2><p className={`text-sm ${muted}`}>Latest appointment requests</p></div></div>
          <Link href="/admin/appointments" className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-primary dark:border-slate-700">View All</Link></div>
          {(recent.data ?? []).length === 0 ? <p className={`rounded-xl border border-dashed border-slate-300 p-8 text-center ${muted} dark:border-slate-600`}>No appointment requests yet.</p> : (
            <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className={muted}><tr>{["#", "Business Name", "Owner", "Submitted", "Status", ""].map((h) => <th key={h} className="whitespace-nowrap px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{recent.data!.map((a, i) => <tr key={a.id} className="border-t border-slate-100 dark:border-slate-700"><td className="px-3 py-3">{i + 1}</td><td className="px-3 py-3 font-medium">{a.business_name}</td><td className="px-3 py-3">{a.owner_name}</td>
                <td className="whitespace-nowrap px-3 py-3">{fmtDateTime(a.created_at)}</td><td className="px-3 py-3"><Badge value={a.status} /></td><td className="px-3 py-3"><Link href={`/admin/appointments/${a.id}`} className="font-medium text-primary hover:underline">Review</Link></td></tr>)}</tbody></table></div>
          )}
          <Link href="/admin/appointments" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">View all appointments <ArrowRight size={16} aria-hidden /></Link></section>
        <section className={card} aria-labelledby="rc"><div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-3"><Clock className="text-primary" aria-hidden /><div><h2 id="rc" className="font-bold">Recent Activities</h2><p className={`text-sm ${muted}`}>Latest system activities</p></div></div>
          <Link href="/admin/audit-logs" className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-primary dark:border-slate-700">View All</Link></div>
          {(logs.data ?? []).length === 0 ? <p className={`rounded-xl border border-dashed border-slate-300 p-8 text-center ${muted} dark:border-slate-600`}>No administrative activity recorded yet.</p> : (
            <ul className="space-y-4">{logs.data!.map((l, i) => { const I = actionIcon(l.action); const biz = one(l.businesses)?.name, who = one(l.profiles)?.full_name; return (
              <li key={i} className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-50 text-primary dark:bg-slate-700"><I size={18} aria-hidden /></span>
                <div className="min-w-0 flex-1"><p className="font-medium">{humanize(l.action)}</p><p className={`truncate text-sm ${muted}`}>{biz ?? who ?? "System"}</p></div><span className={`shrink-0 text-xs ${muted}`}>{timeAgo(l.created_at)}</span></li>); })}</ul>
          )}</section>
      </div>
    </div>
  );
}
