import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { card, muted } from "@/lib/ui";

export const tones = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300", green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300",
  purple: "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300", orange: "bg-orange-50 text-orange-500 dark:bg-orange-950 dark:text-orange-300",
  red: "bg-rose-50 text-rose-500 dark:bg-rose-950 dark:text-rose-300", indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300",
} as const;
export type Tone = keyof typeof tones;

export function IconBadge({ icon: Icon, tone = "blue", className = "h-14 w-14", size = 26 }: { icon: LucideIcon; tone?: Tone; className?: string; size?: number }) {
  return <span className={`grid shrink-0 place-items-center rounded-2xl ${tones[tone]} ${className}`}><Icon size={size} aria-hidden /></span>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="inline-block rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-primary dark:bg-slate-800">{children}</span>;
}

export function Accent({ children }: { children: React.ReactNode }) {
  return <span className="text-primary">{children}</span>;
}

export function FeatureCard({ icon, tone, title, text, href }: { icon: LucideIcon; tone: Tone; title: string; text: string; href?: string }) {
  return (
    <article className={`${card} flex h-full flex-col transition hover:-translate-y-1 hover:shadow-lg`}>
      <IconBadge icon={icon} tone={tone} />
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className={`mt-2 flex-1 text-sm leading-relaxed ${muted}`}>{text}</p>
      {href && <Link href={href} className="mt-5 flex items-center justify-between text-sm font-medium text-primary" aria-label={`Learn more about ${title}`}>Learn more
        <span className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 dark:border-slate-600"><ArrowRight size={16} aria-hidden /></span></Link>}
    </article>
  );
}

export function CTABand({ eyebrow, title, text, children, art }: { eyebrow?: string; title: string; text: string; children: React.ReactNode; art?: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-50 via-blue-50 to-indigo-50 p-8 dark:from-slate-800 dark:to-slate-800 sm:p-10">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <div>
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
          <p className={`mt-3 ${muted}`}>{text}</p>
          <div className="mt-6 flex flex-wrap gap-3">{children}</div>
        </div>
        {art && <div className="hidden justify-end md:flex">{art}</div>}
      </div>
    </section>
  );
}

export function FeatureStrip({ items }: { items: readonly { icon: LucideIcon; tone: Tone; title: string; text: string }[] }) {
  return (
    <div className="border-y border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon, tone, title, text }) => (
          <div key={title} className="flex flex-col items-center text-center"><IconBadge icon={icon} tone={tone} className="h-12 w-12 !rounded-full" size={22} />
            <p className="mt-3 font-semibold">{title}</p><p className={`text-sm ${muted}`}>{text}</p></div>
        ))}
      </div>
    </div>
  );
}
