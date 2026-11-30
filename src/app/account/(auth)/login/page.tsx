import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, CalendarDays, Quote, ShieldCheck, User, UserRound } from "lucide-react";
import { AccountLoginForm } from "@/components/account/AccountForms";
import { Accent, Eyebrow, FeatureStrip, IconBadge } from "@/components/site/blocks";
import { PersonArt } from "@/components/site/art";
import { strip } from "@/lib/content";
import { getSession } from "@/lib/auth";
import { card, container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Login User Account" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; notice?: string }> }) {
  const s = await getSession();
  if (s) redirect(s.roles.includes("super_admin") ? "/admin" : "/account/dashboard");
  const { next, notice } = await searchParams;
  const benefits = [[CalendarDays, "blue", "Book Appointments", "Submit and track your requests"], [BarChart3, "green", "View Status", "Check approval updates in real time"], [UserRound, "purple", "Access Your Portal", "Manage your profile and settings"], [ShieldCheck, "orange", "Secure and Reliable", "Your information is always protected"]] as const;
  return (
    <>
      <section className={`${container} max-w-7xl grid items-start gap-10 py-12 lg:grid-cols-[1.1fr_1fr]`}>
        <div>
          <Eyebrow><span className="inline-flex items-center gap-2"><User size={13} aria-hidden />Welcome back</span></Eyebrow>
          <h1 className="mt-5 text-5xl font-extrabold leading-tight tracking-tight">Login to Your <Accent>Account</Accent></h1>
          <p className={`mt-4 max-w-md text-lg ${muted}`}>Manage your appointments, track your requests, and access your business portal, all in one place.</p>
          <div className="relative mt-8 hidden min-h-[22rem] md:block">
            <div className="absolute inset-y-4 left-24 right-0 rounded-[80px] bg-blue-100/70" />
            <div className="absolute bottom-0 right-6"><PersonArt className="h-80 w-64" /></div>
            <ul className={`${card} relative w-64 space-y-4 !p-4`}>{benefits.map(([Icon, tone, t, d]) => (
              <li key={t} className="flex items-center gap-3"><IconBadge icon={Icon} tone={tone} className="h-10 w-10" size={18} /><span className="text-sm"><span className="block font-semibold">{t}</span><span className={`text-xs ${muted}`}>{d}</span></span></li>
            ))}</ul>
          </div>
          <p className="mt-6 flex items-center gap-3 rounded-2xl bg-blue-50 p-4 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><Quote className="text-primary" aria-hidden />One account opens more possibilities for your business.</p>
        </div>
        <div className={`${card} !p-8`}>
          <div className="text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-blue-100 text-primary"><User size={36} aria-hidden /></span>
            <h2 className="mt-4 text-3xl font-bold">Welcome Back</h2><p className={`mt-1 ${muted}`}>Login to continue to your account.</p></div>
          {notice === "booking" && <p role="status" className="mt-5 rounded-xl bg-blue-50 p-3 text-sm font-medium dark:bg-slate-900">Please log in or create an account before booking an appointment.</p>}
          <div className="mt-6"><AccountLoginForm next={next} /></div>
          <p className={`mt-6 text-center text-sm ${muted}`}>Don&apos;t have an account? <Link href={next === "/book-appointment" ? "/account/register?next=/book-appointment" : "/account/register"} className="font-medium text-primary hover:underline">Register now</Link></p>
          <p className={`mt-2 text-center text-sm ${muted}`}>Staff or approved owners? <Link href="/login" className="font-medium text-primary hover:underline">Login to Queue Dashboard</Link></p>
        </div>
      </section>
      <FeatureStrip items={[{ ...strip[0], title: "Quick Access", text: "Login and manage your appointments in seconds" }, { ...strip[1], text: "Industry-standard sign-in protection" }, { icon: strip[2].icon, tone: "purple", title: "Stay Updated", text: "Track your requests in real time" }, { ...strip[2], tone: "orange", title: "Built for Businesses", text: "Designed to make queue management easier" }]} />
    </>
  );
}
