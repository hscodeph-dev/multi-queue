import type { LucideIcon } from "lucide-react";
import { AlertTriangle } from "lucide-react";
import { card, muted } from "@/lib/ui";

export function PageHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return <div className="mb-6"><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>{subtitle && <p className={`mt-1 ${muted}`}>{subtitle}</p>}</div>;
}

const statTones = {
  blue: ["from-blue-50 to-white border-blue-100 dark:from-slate-800 dark:to-slate-800 dark:border-slate-700", "bg-blue-500"],
  green: ["from-emerald-50 to-white border-emerald-100 dark:from-slate-800 dark:to-slate-800 dark:border-slate-700", "bg-emerald-500"],
  red: ["from-rose-50 to-white border-rose-100 dark:from-slate-800 dark:to-slate-800 dark:border-slate-700", "bg-rose-500"],
  orange: ["from-orange-50 to-white border-orange-100 dark:from-slate-800 dark:to-slate-800 dark:border-slate-700", "bg-orange-500"],
  purple: ["from-violet-50 to-white border-violet-100 dark:from-slate-800 dark:to-slate-800 dark:border-slate-700", "bg-violet-500"],
  cyan: ["from-sky-50 to-white border-sky-100 dark:from-slate-800 dark:to-slate-800 dark:border-slate-700", "bg-sky-500"],
  pink: ["from-pink-50 to-white border-pink-100 dark:from-slate-800 dark:to-slate-800 dark:border-slate-700", "bg-pink-500"],
  indigo: ["from-indigo-50 to-white border-indigo-100 dark:from-slate-800 dark:to-slate-800 dark:border-slate-700", "bg-indigo-500"],
} as const;

export function StatCard({ label, value, icon: Icon, hint, tone }: { label: string; value: number | string; icon: LucideIcon; hint?: string; tone?: keyof typeof statTones }) {
  const t = tone ? statTones[tone] : null;
  return (
    <div className={t ? `rounded-2xl border bg-gradient-to-br p-5 shadow-sm ${t[0]}` : card}>
      <div className="flex items-start gap-4">
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white shadow-md ${t ? t[1] : "bg-primary"}`}><Icon size={22} aria-hidden /></span>
        <div className="min-w-0"><p className="text-sm text-slate-600 dark:text-slate-300">{label}</p><p className="text-3xl font-bold tracking-tight">{value}</p></div>
      </div>
      {hint && <p className={`mt-3 text-sm ${muted}`}>{hint}</p>}
    </div>
  );
}

export function ErrorPanel({ message }: { message: string }) {
  return (
    <div role="alert" className="mb-4 flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
      <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden /><p>We could not load this data. {message}</p>
    </div>
  );
}

export function ComingSoon({ title, phase, planned }: { title: string; phase: string; planned: string[] }) {
  return (
    <>
      <PageHeading title={title} subtitle={`Built in ${phase}.`} />
      <div className={card}>
        <p className="font-medium">Planned for this page</p>
        <ul className={`mt-3 list-disc space-y-1 pl-5 text-sm ${muted}`}>{planned.map((p) => <li key={p}>{p}</li>)}</ul>
      </div>
    </>
  );
}
