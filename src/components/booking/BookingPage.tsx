"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Building2, CalendarCheck, CalendarDays, CheckCircle2, ClipboardList, Clock, FileText, Info, Loader2, Lock, Mail, MapPin, Phone, Shield, User, UserRound, type LucideIcon } from "lucide-react";
import { AuthenticationRequiredDialog } from "./AuthenticationRequiredDialog";
import { BusinessTypeSelect } from "./BusinessTypeSelect";
import { RangePicker } from "./RangePicker";
import { createAppointment } from "@/app/actions/appointments";
import { bookingSchema, businessTypes, daysInclusive, formatLong, nowInTz, operatingDaysIn, type BookingData, type OperatingDays } from "@/lib/booking";

export type Profile = { fullName: string; email: string; phone: string; businessName: string; businessType: string };

const DRAFT_KEY = "mq-booking-draft-v1";
const field = "h-12 w-full rounded-xl border bg-white pl-11 pr-3 transition placeholder:text-slate-400 focus-visible:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary/30 dark:bg-slate-900";
const okB = "border-slate-200 dark:border-slate-600", badB = "border-red-500";
const panelCls = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-7";

function Row({ id, label, icon: Icon, required = true, error, children }: { id: string; label: string; icon: LucideIcon; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label} {required ? <span className="text-red-500" aria-hidden>*</span> : <span className="font-normal text-slate-500">(Optional)</span>}</label>
      <div className="relative"><Icon size={18} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" aria-hidden />{children}</div>
      {error && <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
const StepHead = ({ n, icon: Icon, title, sub }: { n: number; icon: LucideIcon; title: string; sub: string }) => (
  <div className="mb-5 flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-50 text-primary dark:bg-slate-700"><Icon size={20} aria-hidden /></span>
    <div><h2 className="text-lg font-bold">{n}. {title}</h2><p className="text-sm text-slate-500 dark:text-slate-400">{sub}</p></div></div>
);

const emptyValues = (p: Profile | null): BookingData => ({
  businessName: p?.businessName ?? "", ownerName: p?.fullName ?? "", email: p?.email ?? "", phone: p?.phone ?? "",
  businessType: !p?.businessType ? "" : businessTypes.includes(p.businessType) ? p.businessType : "Other",
  customType: p?.businessType && !businessTypes.includes(p.businessType) ? p.businessType : "",
  businessAddress: "", purpose: "", info: "", dateFrom: "", dateTo: "", operatingDays: "both",
});

/** `profile` is null for visitors who are not signed in: they can fill in the form but cannot submit it. */
export function BookingPage({ profile }: { profile: Profile | null }) {
  const router = useRouter();
  const signedIn = !!profile;
  const [now, setNow] = useState<Date | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [dialog, setDialog] = useState(false);
  useEffect(() => setNow(new Date()), []);

  const { register, control, handleSubmit, watch, setValue, reset, formState: { errors, isSubmitting } } = useForm<BookingData>({ resolver: zodResolver(bookingSchema), defaultValues: emptyValues(profile) });
  const type = watch("businessType"), purpose = watch("purpose"), dateFrom = watch("dateFrom"), dateTo = watch("dateTo"), opDays = watch("operatingDays") as OperatingDays;

  // Draft: kept for this browser tab only (sessionStorage), never includes passwords. Restored after login or register.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) { const d = JSON.parse(raw) as Partial<BookingData>; reset({ ...emptyValues(profile), ...d, ...(profile ? { email: profile.email } : {}) }); }
    } catch { /* ignore unreadable drafts */ }
    const sub = watch((vals) => { try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(vals)); } catch { /* storage unavailable */ } });
    return () => sub.unsubscribe();
  }, [profile, reset, watch]);
  const closeDialog = useCallback(() => setDialog(false), []);

  async function onSubmit(data: BookingData) {
    setNotice(null);
    const r = await createAppointment({ ...data, operatingDays: data.operatingDays ?? "both" });
    if (r.ok) { try { sessionStorage.removeItem(DRAFT_KEY); } catch {} setDone(r.reference); return; }
    if (r.code === "AUTH") { setDialog(true); return; }
    setNotice(r.message);
  }

  if (done) return (
    <div className="px-3 py-16">
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-700 dark:bg-slate-800">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" aria-hidden />
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Request received</h1>
        <p className="mt-3 text-slate-500 dark:text-slate-400">Your reference is <strong className="font-mono text-slate-900 dark:text-slate-100">{done}</strong>. Keep it for your records.</p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">We will review your request and contact you by email. Booking an appointment does not activate Queue Dashboard access.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => { reset(emptyValues(profile)); setNotice(null); setDone(null); }} className="rounded-xl border border-slate-200 px-5 py-2.5 font-medium hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700">Book another appointment</button>
          <Link href="/account/appointments" className="inline-flex rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-2.5 font-medium text-white">View my appointments</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <header className="mb-8 flex items-start gap-3 sm:gap-5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blue-100 text-primary sm:h-20 sm:w-20"><CalendarDays className="h-6 w-6 sm:h-10 sm:w-10" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500 sm:tracking-[0.25em]">Appointment booking</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Book an <span className="bg-gradient-to-r from-[#2563EB] to-[#7C3AED] bg-clip-text text-transparent">Appointment</span></h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Fill in your details, choose the dates you need, and we&apos;ll take care of the rest.</p>
        </div>
        <div className="hidden text-right md:block"><p className="font-script text-lg italic text-primary" style={{ fontFamily: "'Segoe Script','Brush Script MT',cursive" }}>Your Time Matters</p><p className="mt-2 text-sm text-slate-500">We&apos;re here to assist you.</p></div>
      </header>

      <form noValidate onSubmit={(e) => { if (!signedIn) { e.preventDefault(); setDialog(true); return; } return handleSubmit(onSubmit)(e); }} className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className={panelCls}>
          <StepHead n={1} icon={CalendarDays} title="Requested Queue Dashboard Access Period" sub="Choose the dates you want to use the Queue Dashboard." />
          {now ? <RangePicker today={nowInTz(now).date} from={dateFrom} to={dateTo} error={errors.dateFrom?.message ?? errors.dateTo?.message}
            onChange={(f, t) => { setValue("dateFrom", f, { shouldValidate: true }); setValue("dateTo", t, { shouldValidate: !!t }); }} />
            : <div className="h-72 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-700" aria-label="Loading calendar" />}
          {dateFrom && dateTo && <p className="mt-3 flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm dark:bg-slate-900/60"><CalendarDays size={18} className="text-primary" aria-hidden />
            <span><span className="font-semibold">Selected period:</span> {formatLong(dateFrom)} to {formatLong(dateTo)} ({daysInclusive(dateFrom, dateTo)} calendar days)</span></p>}
          <div className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-700">
            <StepHead n={2} icon={FileText} title="Appointment Purpose" sub="Let us know the reason for your appointment." />
            <textarea {...register("purpose")} rows={4} maxLength={500} aria-label="Appointment purpose" placeholder="Type your appointment purpose here..."
              className={`w-full rounded-xl border bg-white p-3 transition placeholder:text-slate-400 focus-visible:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary/30 dark:bg-slate-900 ${errors.purpose ? badB : okB}`} />
            <div className="mt-1 flex justify-between text-sm"><span role="alert" className="text-red-600 dark:text-red-400">{errors.purpose?.message}</span><span className="text-slate-500" aria-live="polite">{purpose.length}/500</span></div>
          </div>
        </div>

        <div className={panelCls}>
          <StepHead n={3} icon={User} title="Your Information" sub="Please provide your details to book an appointment." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Row id="businessName" label="Business Name" icon={Building2} error={errors.businessName?.message}><input id="businessName" {...register("businessName")} autoComplete="organization" placeholder="Enter business name" className={`${field} ${errors.businessName ? badB : okB}`} /></Row>
            <Row id="ownerName" label="Owner Complete Name" icon={UserRound} error={errors.ownerName?.message}><input id="ownerName" {...register("ownerName")} autoComplete="name" placeholder="Enter complete name" className={`${field} ${errors.ownerName ? badB : okB}`} /></Row>
            <Row id="email" label="Email Address" icon={Mail} error={errors.email?.message}><input id="email" type="email" {...register("email")} autoComplete="email" readOnly={signedIn} title={signedIn ? "Taken from your account" : undefined} placeholder="Enter your email address" className={`${field} ${errors.email ? badB : okB} ${signedIn ? "bg-slate-50 dark:bg-slate-800" : ""}`} /></Row>
            <Row id="phone" label="Contact Number" icon={Phone} error={errors.phone?.message}><input id="phone" type="tel" {...register("phone")} autoComplete="tel" placeholder="Enter contact number" className={`${field} ${errors.phone ? badB : okB}`} /></Row>
            <div><span className="mb-1.5 block text-sm font-semibold">Business Type <span className="text-red-500" aria-hidden>*</span></span>
              <Controller name="businessType" control={control} render={({ field: f }) => <BusinessTypeSelect value={f.value} onChange={f.onChange} invalid={!!errors.businessType} />} />
              {errors.businessType && <p role="alert" className="mt-1 text-sm text-red-600">{errors.businessType.message}</p>}</div>
            <Row id="businessAddress" label="Business Address" icon={MapPin} error={errors.businessAddress?.message}><input id="businessAddress" {...register("businessAddress")} autoComplete="street-address" placeholder="Enter business address" className={`${field} ${errors.businessAddress ? badB : okB}`} /></Row>
          </div>
          {type === "Other" && <div className="mt-4"><input aria-label="Your business type" {...register("customType")} placeholder="Describe your business type" className={`${field} !pl-3 ${errors.customType ? badB : okB}`} />{errors.customType && <p role="alert" className="mt-1 text-sm text-red-600">{errors.customType.message}</p>}</div>}

          <div role="radiogroup" aria-labelledby="opdays-title" className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-700">
            <h2 id="opdays-title" className="mb-3 flex items-center gap-3 text-lg font-bold"><span className="grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-primary dark:bg-slate-700"><Clock size={20} aria-hidden /></span>4. Requested Operating Days <span className="text-red-500" aria-hidden>*</span></h2>
            <div className="grid gap-3 sm:grid-cols-3">{([["weekdays", "Weekdays Only", "Mon - Fri"], ["weekends", "Weekends Only", "Sat - Sun"], ["both", "Both", "Mon - Sun"]] as const).map(([o, t, d]) => (
              <label key={o} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${opDays === o ? "border-primary bg-blue-50 dark:bg-slate-700" : "border-slate-200 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700"}`}>
                <input type="radio" value={o} {...register("operatingDays")} className="h-4 w-4 accent-[#2563EB]" /><span><span className="block font-semibold">{t}</span><span className="text-slate-500">{d}</span></span></label>
            ))}</div>
            {dateFrom && dateTo && <p className="mt-2 text-xs text-slate-500">{operatingDaysIn(dateFrom, dateTo, opDays)} operating day(s) in the selected period.</p>}
          </div>

          <div className="mt-6"><Row id="info" label="Additional Information" icon={Info} required={false} error={errors.info?.message}>
            <textarea id="info" rows={3} maxLength={500} {...register("info")} placeholder="Anything else we should know?" className={`${field} h-auto py-3 ${errors.info ? badB : okB}`} /></Row></div>

          {notice && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">{notice}</p>}
          <button type="submit" disabled={isSubmitting}
            className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-lg font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0 motion-reduce:transition-none">
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <CalendarCheck aria-hidden />}{isSubmitting ? "Sending..." : "Request Appointment"}{!isSubmitting && <ArrowRight aria-hidden />}
          </button>
          <p className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-slate-500"><Lock size={13} aria-hidden />Your information will only be used for appointment purposes.</p>
        </div>
      </form>

      <ul className="mt-10 grid gap-5 rounded-3xl border border-slate-200 bg-white p-6 sm:grid-cols-3 dark:border-slate-700 dark:bg-slate-800">
        {([[CalendarDays, "Easy Booking", "In just a few clicks"], [Clock, "Save Time", "Pick what works for you"], [Shield, "Reliable Service", "We're here to help"]] as const).map(([I, t, d]) => (
          <li key={t} className="flex items-center gap-3"><I className="h-9 w-9 text-primary" aria-hidden /><div><p className="font-semibold">{t}</p><p className="text-sm text-slate-500">{d}</p></div></li>
        ))}
      </ul>
      <AuthenticationRequiredDialog open={dialog} onClose={closeDialog} />
    </div>
  );
}
