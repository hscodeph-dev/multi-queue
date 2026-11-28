import Link from "next/link";
import { Lock, MonitorPlay, Hourglass, CalendarClock } from "lucide-react";
import { Badge } from "@/components/Badge";
import { queueLabel, type QueueAccess } from "@/lib/account";
import { fmtDays } from "@/lib/format";
import { btnGhost, card, muted } from "@/lib/ui";

const go = "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2196F3] to-[#7C3AED] px-5 py-3 font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5";

export function QueueAccessCard({ qa, detailed = false }: { qa: QueueAccess; detailed?: boolean }) {
  const rows: [string, React.ReactNode][] = [
    ["Business", qa.businessName ?? "-"], ["Account status", <Badge key="s" value={qa.state === "none" ? "pending" : qa.state} />],
    ["Activation date", qa.activation ?? "-"], ["Expiration date", qa.lastDay ?? "-"], ["Remaining access", qa.remaining != null ? `${qa.remaining} day${qa.remaining === 1 ? "" : "s"}` : "-"],
  ];
  if (detailed && qa.requested) rows.splice(2, 0, ["Requested access period", fmtDays(qa.requested.from, qa.requested.to)]);
  return (
    <section className={`${card} space-y-4`} aria-labelledby="qa-title">
      <div className="flex items-center justify-between"><h2 id="qa-title" className="text-lg font-semibold">Queue Dashboard Access</h2><span className="sr-only">{queueLabel[qa.state]}</span></div>
      <dl className="space-y-2 text-sm">{rows.map(([k, v]) => <div key={k} className="flex items-center justify-between gap-3"><dt className={muted}>{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>
      {qa.state === "active" && <a href="/account/go/queue-dashboard" className={go}><MonitorPlay size={18} aria-hidden />LOGIN TO QUEUE DASHBOARD</a>}
      {qa.state === "pending_approval" && <p className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100"><Hourglass size={18} aria-hidden />Awaiting Super Admin Approval</p>}
      {qa.state === "pending_activation" && <p className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100"><CalendarClock size={18} aria-hidden />Your Queue Dashboard access will begin on {qa.activation}.</p>}
      {qa.state === "expired" && <div className="space-y-3"><p className="rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">Your Queue Dashboard access has expired.</p><Link href="/account/extension" className={`${btnGhost} w-full`}>Request Extension</Link></div>}
      {qa.state === "suspended" && <p className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"><Lock size={18} aria-hidden />Access Restricted</p>}
      {qa.state === "none" && <div className="space-y-3"><p className={`text-sm ${muted}`}>You have not requested dashboard access yet.</p><Link href="/account/book" className={go}>Book an Appointment</Link></div>}
    </section>
  );
}
