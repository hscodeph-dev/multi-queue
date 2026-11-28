import { PageHero } from "./PageHero";
import { container, muted } from "@/lib/ui";

export function Legal({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <>
      <PageHero title={title} subtitle="Last updated: November 2026. This is a starting template; have it reviewed by a legal professional before launch." />
      <div className={`${container} max-w-3xl space-y-8 pt-4`}>
        {sections.map(([h, p]) => (<section key={h}><h2 className="text-xl font-semibold">{h}</h2><p className={`mt-2 ${muted}`}>{p}</p></section>))}
      </div>
    </>
  );
}
