import type { Metadata } from "next";
import { features } from "@/lib/site";
import { PageHero } from "@/components/PageHero";
import { card, container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Features" };

export default function Features() {
  return (
    <>
      <PageHero title="Features" subtitle="Built for clinics, service centers and any business with a waiting area." />
      <div className={`${container} grid gap-5 pt-4 sm:grid-cols-2`}>
        {features.map(({ icon: Icon, title, text }) => (
          <article key={title} className={`${card} flex gap-4`}>
            <Icon className="mt-1 shrink-0 text-primary" aria-hidden />
            <div><h2 className="text-lg font-semibold">{title}</h2><p className={`mt-1 ${muted}`}>{text}</p></div>
          </article>
        ))}
      </div>
    </>
  );
}
