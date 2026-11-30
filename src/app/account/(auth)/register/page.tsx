import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CalendarDays, BarChart3, ShieldCheck, UserRound, UserPlus } from "lucide-react";
import { RegisterForm } from "@/components/account/AccountForms";
import { Accent, Eyebrow, FeatureStrip, IconBadge } from "@/components/site/blocks";
import { PersonArt } from "@/components/site/art";
import { strip } from "@/lib/content";
import { getSession } from "@/lib/auth";
import { card, container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Register Account" };

export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getSession()) redirect("/account/dashboard");
  const { next } = await searchParams;
  const benefits = [[CalendarDays, "blue", "Book Appointments", "Schedule and manage your appointment requests easily."], [BarChart3, "green", "Track Your Requests", "Check the status of your appointments in real time."],
    [UserRound, "purple", "Access Your Portal", "Manage your profile, business details and account settings."], [ShieldCheck, "orange", "Secure and Reliable", "Your information is safe and will only be used for appointment purposes."]] as const;
  return (
    <>
      <section className={`${container} max-w-7xl grid items-start gap-10 py-12 lg:grid-cols-[1fr_1.15fr]`}>
        <div>
          <Eyebrow>Create an account</Eyebrow>
          <h1 className="mt-5 text-5xl font-extrabold leading-tight tracking-tight">Join Multi-Queue<br /><Accent>Get Started Today</Accent></h1>
          <p className={`mt-4 max-w-md text-lg ${muted}`}>Register an account to book appointments, track your requests, and manage your business queue access, all in one place.</p>
          <ul className="mt-8 space-y-5">{benefits.map(([Icon, tone, t, d]) => (
            <li key={t} className="flex items-center gap-4"><IconBadge icon={Icon} tone={tone} className="h-14 w-14 !rounded-full" size={24} /><div><p className="font-semibold">{t}</p><p className={`text-sm ${muted}`}>{d}</p></div></li>
          ))}</ul>
          <div className="relative mt-6 hidden h-56 md:block" aria-hidden><div className="absolute inset-x-0 bottom-0 top-8 rounded-[60px] bg-blue-100/60" /><div className="absolute bottom-0 left-6 h-56 w-48 overflow-hidden"><PersonArt className="h-64 w-48" /></div></div>
        </div>
        <div className={`${card} !p-7`}>
          <div className="mb-6 flex items-center gap-4"><span className="grid h-16 w-16 place-items-center rounded-full bg-blue-100 text-primary"><UserPlus size={28} aria-hidden /></span>
            <div><h2 className="text-2xl font-bold">Create Your Account</h2><p className={muted}>Fill in your details to get started.</p></div></div>
          <RegisterForm next={next} />
        </div>
      </section>
      <FeatureStrip items={strip} />
    </>
  );
}
