import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Accent, CTABand, Eyebrow, FeatureCard } from "@/components/site/blocks";
import { CalendarArt, DemoChip, PersonArt } from "@/components/site/art";
import { pageFeatures } from "@/lib/content";
import { btnOutline, btnPrimary, container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Features" };

export default function Features() {
  return (
    <>
      <section className={`${container} max-w-7xl grid items-center gap-8 py-14 md:grid-cols-[1.2fr_1fr]`}>
        <div>
          <Eyebrow>Features</Eyebrow>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Powerful features for <Accent>better queue management</Accent></h1>
          <p className={`mt-5 max-w-lg text-lg ${muted}`}>Everything you need to manage queues, customers, and your business in one modern and easy-to-use platform.</p>
        </div>
        <div className="relative mx-auto hidden h-72 w-full max-w-sm md:block">
          <div className="absolute inset-x-6 bottom-0 top-6 rounded-[60px] bg-blue-100/70" />
          <div className="absolute bottom-0 right-4"><PersonArt className="h-72 w-56" /></div>
          <div className="float-y absolute left-2 top-4 w-40 rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-xl"><div className="mb-1 flex justify-center"><DemoChip /></div>
            <p className="text-xs text-slate-500">Now Serving</p><p className="text-3xl font-extrabold text-slate-900">T-015</p><span className="mt-1 inline-block rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-white">Counter 2</span></div>
        </div>
      </section>
      <section className={`${container} max-w-7xl`}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{pageFeatures.map((f) => <FeatureCard key={f.title} {...f} href="/how-it-works" />)}</div>
      </section>
      <section className={`${container} max-w-7xl py-16`}>
        <CTABand eyebrow="Ready to get started?" title="Manage your queue smarter today." text="Book an appointment and let us help you set up your business with a modern queue system." art={<CalendarArt />}>
          <Link href="/book-appointment" className={btnPrimary}>Book an appointment <ArrowRight size={18} aria-hidden /></Link>
          <Link href="/how-it-works" className={btnOutline}><PlayCircle size={18} aria-hidden />Watch how it works</Link>
        </CTABand>
      </section>
    </>
  );
}
