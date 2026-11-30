import Link from "next/link";
import { ArrowRight, Building2, PlayCircle, Zap, Layers } from "lucide-react";
import { Faq } from "@/components/Faq";
import { Accent, CTABand, Eyebrow, FeatureCard, IconBadge } from "@/components/site/blocks";
import { DashboardPreview } from "@/components/site/art";
import { homeFeatures, homeSteps, useCases } from "@/lib/content";
import { btnOutline, btnPrimary, card, container, muted } from "@/lib/ui";

export default function Home() {
  const mini = [[Zap, "blue", "Faster Service", "Happier Customers"], [Layers, "blue", "Organized Queues", "Better Efficiency"], [Building2, "blue", "Modern & Reliable", "Built for Your Business"]] as const;
  return (
    <>
      <section className={`${container} grid max-w-7xl items-center gap-10 py-14 lg:grid-cols-[1fr_1.1fr] lg:py-20`}>
        <div>
          <Eyebrow>Modern Queue Management</Eyebrow>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]"><Accent>Queues</Accent> that run themselves, for every business you serve.</h1>
          <p className={`mt-5 max-w-xl text-lg leading-relaxed ${muted}`}>A modern Queue Management System for clinics, service centers, government offices, and businesses. Let your customers register by QR code and track their place in line from their phone.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/book-appointment" className={btnPrimary}>Book an Appointment <ArrowRight size={18} aria-hidden /></Link>
            <Link href="/how-it-works" className={btnOutline}><PlayCircle size={18} aria-hidden />See How It Works</Link>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-3">{mini.map(([Icon, tone, a, b]) => (
            <li key={a} className="flex items-center gap-3"><IconBadge icon={Icon} tone={tone} className="h-11 w-11" size={20} /><span className="text-sm"><span className="block font-semibold">{a}</span><span className={muted}>{b}</span></span></li>
          ))}</ul>
        </div>
        <DashboardPreview />
      </section>

      <section className="bg-slate-50 py-16 dark:bg-slate-950/40">
        <div className={`${container} max-w-7xl`}>
          <Eyebrow>Features</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Everything a front desk needs</h2>
          <p className={`mt-2 ${muted}`}>Powerful tools to manage queues, customers, and your business, all in one platform.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{homeFeatures.map((f) => <FeatureCard key={f.title} {...f} href="/features" />)}</div>
        </div>
      </section>

      <section className={`${container} max-w-7xl py-16`}>
        <div className="rounded-3xl bg-gradient-to-r from-blue-50 to-indigo-50 p-8 dark:from-slate-800 dark:to-slate-800 sm:p-12">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">From booking to first customer</h2>
          <p className={`mt-2 ${muted}`}>A simple process for businesses and customers.</p>
          <ol className="mt-10 grid gap-8 md:grid-cols-5">{homeSteps.map(({ icon: Icon, title, text }, i) => (
            <li key={title}><div className="mb-3 flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-sm font-bold text-white">{i + 1}</span><Icon className="text-primary" aria-hidden /></div>
              <h3 className="font-semibold">{title}</h3><p className={`mt-1 text-sm ${muted}`}>{text}</p></li>
          ))}</ol>
        </div>
      </section>

      <section className={`${container} max-w-7xl grid gap-10 pb-16 lg:grid-cols-2`}>
        <div>
          <Eyebrow>Built for</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold tracking-tight">Made for places with a waiting area</h2>
          <p className={`mt-2 ${muted}`}>Multi-Queue fits any business that serves people in line.</p>
          <div className="mt-6 space-y-4">{useCases.map(({ icon, tone, title, text }) => (
            <div key={title} className={`${card} flex items-start gap-4 !p-5`}><IconBadge icon={icon} tone={tone} className="h-12 w-12" size={22} /><div><h3 className="font-semibold">{title}</h3><p className={`mt-1 text-sm ${muted}`}>{text}</p></div></div>
          ))}</div>
        </div>
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold tracking-tight">Common questions</h2>
          <p className={`mb-6 mt-2 ${muted}`}>Find answers to the most common questions.</p>
          <Faq limit={5} />
          <Link href="/faq" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">View all questions <ArrowRight size={16} aria-hidden /></Link>
        </div>
      </section>

      <section className={`${container} max-w-7xl pb-16`}>
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] p-8 text-white sm:p-10">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-blue-100">Ready to get started?</p><h2 className="mt-2 text-3xl font-bold tracking-tight">Let&apos;s set up your queue system today.</h2><p className="mt-2 text-blue-100">Book an appointment and we&apos;ll help you get started.</p></div>
          <Link href="/book-appointment" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-primary shadow-lg transition hover:bg-blue-50">Book an appointment <ArrowRight size={18} aria-hidden /></Link>
        </div>
      </section>
    </>
  );
}
