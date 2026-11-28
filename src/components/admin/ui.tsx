import type { LucideIcon } from "lucide-react";
import { AlertTriangle } from "lucide-react";
import { card, muted } from "@/lib/ui";

export function PageHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return <div className="mb-6"><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>{subtitle && <p className={`mt-1 ${muted}`}>{subtitle}</p>}</div>;
}

export function StatCard({ label, value, icon: Icon, hint }: { label: string; value: number | string; icon: LucideIcon; hint?: string }) {
  return (
    <div className={card}>
      <div className="flex items-center justify-between"><p className={`text-sm ${muted}`}>{label}</p><Icon size={20} className="text-primary" aria-hidden /></div>
      <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
      {hint && <p className={`mt-1 text-xs ${muted}`}>{hint}</p>}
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
