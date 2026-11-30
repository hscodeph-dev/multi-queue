import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, PlayCircle } from "lucide-react";
import { Accent, Eyebrow, IconBadge } from "@/components/site/blocks";
import { PersonArt } from "@/components/site/art";
import { goals, values } from "@/lib/content";
import { btnOutline, btnPrimary, card, container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "About" };

export default function About() {
  const pts = ["Multiple Businesses", "Real-time Queues", "Easy Setup", "Better Customer Service"];
  return (
    <>
      <section className={`${container} max-w-7xl grid items-center gap-10 py-14 lg:grid-cols-[1.2fr_1fr]`}>
        <div>
          <Eyebrow>About us</Eyebrow>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">We make waiting <Accent>a better experience.</Accent></h1>
          <div className={`mt-6 space-y-4 text-lg leading-relaxed ${muted}`}>
            <p>Multi-Queue is a single platform where many independent businesses run their own queues side by side. Each business has its own staff, counters, customers, branding and reports, and none of it is visible to anyone else.</p>
            <p className="text-base">We built it around a simple idea: customers should never need an account to be served, staff should see the whole queue at a glance, and a business should only need a phone and a printed QR code to start.</p>
            <p className="text-base">Access is arranged personally. Every business starts with an appointment so we can understand how you work before turning anything on.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/book-appointment" className={btnPrimary}>Book an Appointment <ArrowRight size={18} aria-hidden /></Link>
            <Link href="/how-it-works" className={btnOutline}><PlayCircle size={18} aria-hidden />Learn More <ArrowRight size={18} aria-hidden /></Link>
          </div>
        </div>
        <div className="relative mx-auto hidden h-80 w-full max-w-md lg:block">
          <div className="absolute inset-x-4 bottom-0 top-4 rounded-[70px] bg-blue-100/70" />
          <div className="absolute bottom-0 right-8"><PersonArt className="h-80 w-64" /></div>
          <div className="float-y absolute left-0 top-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"><p className="font-semibold text-slate-900">Organized Service</p><p className="font-semibold text-slate-900">Happier People</p><span className="mt-2 block h-1 w-10 rounded bg-primary" /></div>
          <ul className="absolute bottom-10 left-0 space-y-2 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-lg">{pts.map((p) => <li key={p} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-primary text-white"><Check size={12} aria-hidden /></span>{p}</li>)}</ul>
        </div>
      </section>

      <section className={`${container} max-w-7xl`} aria-label="Our goals">
        <div className={`${card} grid gap-6 sm:grid-cols-2 lg:grid-cols-4`}>{goals.map(({ icon, value, label }) => (
          <div key={label} className="flex items-center gap-4"><IconBadge icon={icon} className="h-14 w-14 !rounded-full" /><div><p className="text-3xl font-bold tracking-tight">{value}</p><p className={`text-sm ${muted}`}>{label}</p></div></div>
        ))}</div>
        <p className={`mt-2 text-center text-xs ${muted}`}>These are our goals, not current figures.</p>
      </section>

      <section className={`${container} max-w-7xl grid gap-8 py-16 lg:grid-cols-[1fr_2fr]`}>
        <div><Eyebrow>Our values</Eyebrow><h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Built on Trust, <Accent>Designed for People.</Accent></h2></div>
        <div className="grid gap-4 sm:grid-cols-3">{values.map(({ icon, tone, title, text }) => (
          <div key={title} className={card}><div className="flex items-center gap-3"><IconBadge icon={icon} tone={tone} className="h-12 w-12" size={22} /><h3 className="font-semibold">{title}</h3></div><p className={`mt-3 text-sm leading-relaxed ${muted}`}>{text}</p></div>
        ))}</div>
      </section>
    </>
  );
}
