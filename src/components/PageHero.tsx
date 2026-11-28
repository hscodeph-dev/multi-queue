import { container, muted } from "@/lib/ui";

export function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className={`${container} pb-8 pt-14 sm:pt-20`}>
      <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
      {subtitle && <p className={`mt-4 max-w-2xl text-lg ${muted}`}>{subtitle}</p>}
    </section>
  );
}
