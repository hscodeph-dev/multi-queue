import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, CheckCircle2, UserPlus, Users } from "lucide-react";
import { customerSteps, ownerSteps } from "@/lib/content";
import { btnOutline, btnPrimary, container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "How It Works" };

function Panel({ tone, title, text, icon: Icon, steps, note }: { tone: "blue" | "green"; title: string; text: string; icon: typeof Briefcase; steps: readonly { icon: typeof Briefcase; title: string; text: string }[]; note?: string }) {
  const blue = tone === "blue";
  return (
    <section className={`rounded-3xl border p-6 sm:p-8 ${blue ? "border-blue-100 bg-blue-50/50 dark:border-slate-700 dark:bg-slate-800/60" : "border-emerald-100 bg-emerald-50/50 dark:border-slate-700 dark:bg-slate-800/60"}`}>
      <div className="flex items-center gap-4">
        <span className={`grid h-16 w-16 place-items-center rounded-full ${blue ? "bg-blue-200 text-blue-800" : "bg-emerald-200 text-emerald-800"}`}><Icon size={30} aria-hidden /></span>
        <div><h2 className="text-2xl font-bold">{title}</h2><p className={muted}>{text}</p></div>
      </div>
      <ol className="mt-8 space-y-4">{steps.map(({ icon: I, title: t, text: d }, i) => (
        <li key={t} className="flex gap-4">
          <span className={`mt-4 grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${blue ? "bg-primary" : "bg-emerald-500"}`}>{i + 1}</span>
          <div className="flex flex-1 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <I className={blue ? "text-primary" : "text-emerald-600"} aria-hidden /><div><p className="font-semibold">{t}</p><p className={`text-sm ${muted}`}>{d}</p></div>
          </div>
        </li>
      ))}</ol>
      {note && <p className="mt-6 flex items-center gap-3 rounded-2xl bg-emerald-100/70 p-4 text-sm font-medium text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"><CheckCircle2 className="text-emerald-600" aria-hidden />{note}</p>}
    </section>
  );
}

export default function HowItWorks() {
  return (
    <>
      <section className={`${container} max-w-3xl py-14 text-center`}>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">Simple. Efficient. For everyone.</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">How It <span className="text-primary">Works</span></h1>
        <p className={`mt-4 text-lg ${muted}`}>Two simple journeys, one powerful system. Built for business owners and customers.</p>
      </section>
      <div className={`${container} max-w-7xl grid gap-6 lg:grid-cols-2`}>
        <Panel tone="blue" icon={Briefcase} title="For Business Owners" text="Get started, get approved, and manage your queue easily." steps={ownerSteps} />
        <Panel tone="green" icon={Users} title="For Customers" text="Get your queue number in seconds, no account needed." steps={customerSteps} note="Customers do not need accounts, passwords, or email addresses." />
      </div>
      <section className={`${container} max-w-7xl py-14`}>
        <div className="rounded-3xl bg-gradient-to-r from-blue-50 to-indigo-50 p-10 text-center dark:from-slate-800 dark:to-slate-800">
          <h2 className="text-3xl font-bold tracking-tight">Ready to get started?</h2>
          <p className={`mt-2 ${muted}`}>Create an account and request your appointment today.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/account/register" className={btnPrimary}><UserPlus size={18} aria-hidden />Register an Account <ArrowRight size={18} aria-hidden /></Link>
            <Link href="/book-appointment" className={btnOutline}>Book an Appointment <ArrowRight size={18} aria-hidden /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
