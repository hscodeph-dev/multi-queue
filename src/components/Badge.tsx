import { humanize } from "@/lib/format";

const tone = (v: string) =>
  ["active", "approved", "completed", "serving"].includes(v) ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200"
  : ["pending", "pending_activation", "pending_approval", "rescheduled", "waiting"].includes(v) ? "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100"
  : ["expired", "rejected", "suspended", "cancelled"].includes(v) ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
  : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200";

export function Badge({ value }: { value: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${tone(value)}`}>{humanize(value)}</span>;
}
