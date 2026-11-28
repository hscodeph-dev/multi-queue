import Link from "next/link";
import { Bell, CalendarPlus, CheckCircle2, ClipboardList, Hourglass, History, Timer, XCircle } from "lucide-react";
import { Badge } from "@/components/Badge";
import { QueueAccessCard } from "@/components/account/QueueAccessCard";
import { WelcomeBanner } from "@/components/account/WelcomeBanner";
import { ErrorPanel, StatCard } from "@/components/admin/ui";
import { getQueueAccess } from "@/lib/account";
import { requireAccount } from "@/lib/auth";
import { apptColumns, duration, period, submitted, type Appt } from "@/lib/my-appointments";
import { createClient } from "@/lib/supabase/server";
import { card, muted } from "@/lib/ui";

export const metadata = { title: "Account Dashboard" };

export default async function Page() {
  const s = await requireAccount();
  const sb = await createClient();
  const { data, error } = await sb.from("business_appointments").select(apptColumns).order("created_at", { ascending: false });
  const all = (data ?? []) as Appt[];
  const count = (...st: string[]) => all.filter((a) => st.includes(a.status)).length;
  const qa = await getQueueAccess(sb, s);
  const info: [string, string][] = [["Complete name", s.fullName], ["Email address", s.email], ["Contact number", s.phone ?? "-"], ["Business name", s.businessName ?? "-"], ["Business type", s.businessType ?? "-"]];
  const quick = [[CalendarPlus, "Book an Appointment", "/account/book"], [Timer, "Request Extension", "/account/extension"], [History, "View Access History", "/account/access-history"], [Bell, "Notifications", "/account/notifications"]] as const;

  return (
    <div className="space-y-6">
      <WelcomeBanner />
      {error && <ErrorPanel message={error.message} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Appointments" value={all.length} icon={ClipboardList} />
        <StatCard label="Pending" value={count("pending", "rescheduled")} icon={Hourglass} />
        <StatCard label="Approved" value={count("approved", "completed")} icon={CheckCircle2} />
        <StatCard label="Rejected" value={count("rejected")} icon={XCircle} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className={`${card} space-y-3`}>
          <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Account Information</h2><Link href="/account/profile" className="text-sm font-medium text-primary hover:underline">View Profile</Link></div>
          <dl className="space-y-2 text-sm">{info.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className={muted}>{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>
        </section>
        <QueueAccessCard qa={qa} />
      </div>
      <section className={`${card} space-y-4`}>
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Recent Appointments</h2><Link href="/account/appointments" className="text-sm font-medium text-primary hover:underline">View All</Link></div>
        {all.length === 0 ? <p className={muted}>No appointments yet. <Link href="/account/book" className="font-medium text-primary hover:underline">Book your first one</Link>.</p> : (
          <>
            <div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm">
              <thead className={muted}><tr>{["Reference", "Submitted", "Purpose", "Requested access", "Status", ""].map((h) => <th key={h} className="whitespace-nowrap px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{all.slice(0, 5).map((a) => (
                <tr key={a.id} className="border-t border-slate-100 dark:border-slate-700"><td className="px-3 py-3 font-mono text-xs">{a.reference}</td><td className="whitespace-nowrap px-3 py-3">{submitted(a)}</td>
                  <td className="max-w-48 truncate px-3 py-3">{a.purpose}</td><td className="whitespace-nowrap px-3 py-3">{period(a)}</td><td className="px-3 py-3"><Badge value={a.status} /></td>
                  <td className="px-3 py-3"><Link href={`/account/appointments/${a.id}`} className="font-medium text-primary hover:underline">View</Link></td></tr>
              ))}</tbody></table></div>
            <ul className="space-y-3 md:hidden">{all.slice(0, 5).map((a) => (
              <li key={a.id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700"><div className="flex items-center justify-between"><span className="font-mono text-xs">{a.reference}</span><Badge value={a.status} /></div>
                <p className="mt-2">{submitted(a)}</p><p className={muted}>Access: {period(a)}{duration(a) ? ` (${duration(a)} days)` : ""}</p><Link href={`/account/appointments/${a.id}`} className="mt-2 inline-block font-medium text-primary">View details</Link></li>
            ))}</ul>
          </>
        )}
      </section>
      <section className={`${card}`}>
        <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{quick.map(([Icon, label, href]) => (
          <Link key={href} href={href} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 font-medium transition hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:hover:bg-slate-700"><Icon className="text-primary" aria-hidden /><span>{label}</span></Link>
        ))}</div>
      </section>
    </div>
  );
}
