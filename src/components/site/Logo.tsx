import Link from "next/link";
import { ListChecks } from "lucide-react";

export function Logo({ subtitle = true, href = "/" }: { subtitle?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3" aria-label="Multi-Queue home">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-blue-500/25"><ListChecks size={22} aria-hidden /></span>
      <span className="leading-tight"><span className="block text-lg font-bold tracking-tight">Multi-Queue</span>
        {subtitle && <span className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:block">Smarter Queues. Better Service.</span>}</span>
    </Link>
  );
}
