"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Building2, CalendarCheck, CalendarDays, CheckCircle2, ClipboardList, Clock, Info, Loader2, Lock, Mail, MapPin, Phone, Shield, User, UserRound, type LucideIcon } from "lucide-react";
import { BusinessTypeSelect } from "./BusinessTypeSelect";
import { RangePicker } from "./RangePicker";
import { createAppointment } from "@/app/actions/appointments";
import { bookingSchema, businessTypes, daysInclusive, formatLong, nowInTz, type BookingData } from "@/lib/booking";

export type Profile = { fullName: string; email: string; phone: string; businessName: string; businessType: string };

const box = "rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700 sm:p-8";
const field = "h-12 w-full rounded-xl border bg-white pl-11 pr-3 transition placeholder:text-slate-400 focus-visible:border-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500/40 dark:bg-slate-900";
const ok = "border-slate-300 dark:border-slate-600", bad = "border-red-500";

function Row({ id, label, icon: Icon, required = true, error, children }: { id: string; label: string; icon: LucideIcon; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label} {required ? <span className="text-red-500" aria-hidden>*</span> : <span className="font-normal text-slate-500">(optional)</span>}</label>
      <div className="relative">
        <Icon size={18} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-500" aria-hidden />
        {children}
      </div>
      {error && <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export function BookingPage({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [now, setNow] = useState<Date | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  useEffect(() => setNow(new Date()), []);

  const { register, control, handleSubmit, watch, setValue, reset, formState: { errors, isSubmitting } } = useForm<BookingData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      businessName: profile.businessName, ownerName: profile.fullName, email: profile.email, phone: profile.phone,
      businessType: !profile.businessType ? "" : businessTypes.includes(profile.businessType) ? profile.businessType : "Other",
      customType: profile.businessType && !businessTypes.includes(profile.businessType) ? profile.businessType : "",
      businessAddress: "", purpose: "", info: "", dateFrom: "", dateTo: "", operatingDays: "both", // operating days: always both, not shown
    },
  });
  const type = watch("businessType"), purpose = watch("purpose"), dateFrom = watch("dateFrom"), dateTo = watch("dateTo");

  async function onSubmit(data: BookingData) {
    setNotice(null);
    const r = await createAppointment({ ...data, operatingDays: "both" });
    if (r.ok) { setDone(r.reference); return; }
    if (r.code === "AUTH") { router.push("/account/login?next=/account/book"); return; }
    setNotice(r.message);
  }

  if (done) return (
    <div className="bg-gradient-to-b from-sky-50 via-blue-50 to-indigo-50 px-3 py-16 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-xl ring-1 ring-slate-200/60 dark:bg-slate-800 dark:ring-slate-700">
        <CheckCircle2 className="mx-auto h-14 w-14 text-green-500" aria-hidden />
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Request received</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">Your reference is <strong className="font-mono">{done}</strong>. Keep it for your records.</p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">We will review your request and contact you by email. Booking an appointment does not activate Queue Dashboard access.</p>
        <button onClick={() => { reset(); setNotice(null); setDone(null); }} className="mt-6 rounded-xl border border-slate-300 px-5 py-2.5 font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700">Book another appointment</button>
        <Link href="/account/appointments" className="ml-3 mt-6 inline-flex rounded-xl bg-gradient-to-r from-[#2196F3] to-[#7C3AED] px-5 py-2.5 font-medium text-white">View my appointments</Link>
      </div>
    </div>
  );

  return (
    <div className="bg-gradient-to-b from-sky-50 via-blue-50 to-indigo-50 px-3 py-8 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl rounded-3xl bg-white/70 p-4 shadow-xl ring-1 ring-slate-200/60 backdrop-blur dark:bg-slate-800/50 dark:ring-slate-700 sm:p-8">
        <header className="mb-8 flex items-start gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#4DA3FF] to-[#2196F3] text-white shadow-lg sm:h-[72px] sm:w-[72px]"><CalendarDays className="h-7 w-7 sm:h-9 sm:w-9" aria-hidden /></span>
          <div className="flex-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1B4D] dark:text-white sm:text-5xl">
              Book an <span className="bg-gradient-to-r from-[#2196F3] to-[#7C3AED] bg-clip-text text-transparent">Appointment</span>
            </h1>
            <p className="mt-1 text-slate-600 dark:text-slate-300">Fill in your details, choose the dates you need, and we&apos;ll take care of the rest.</p>
          </div>
          <div className="hidden text-right text-sm text-blue-900 dark:text-blue-200 md:block">
            <p className="flex items-center justify-end gap-3">Your Time Matters <span className="h-0.5 w-8 rounded bg-gradient-to-r from-[#2196F3] to-[#7C3AED]" aria-hidden /></p>
            <p className="mt-3">We&apos;re here to assist you.</p>
          </div>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className={box}>
            <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-900/50">
              <h2 className="font-bold">Requested Queue Dashboard access <span className="text-red-500" aria-hidden>*</span></h2>
              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">The dates you want to use the dashboard. Choose a start date, then an end date.</p>
              {now ? <RangePicker today={nowInTz(now).date} from={dateFrom} to={dateTo} error={errors.dateFrom?.message ?? errors.dateTo?.message}
                onChange={(f, t) => { setValue("dateFrom", f, { shouldValidate: true }); setValue("dateTo", t, { shouldValidate: !!t }); }} />
                : <div className="h-72 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-700" aria-label="Loading calendar" />}
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-5 dark:bg-slate-900/50">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-950"><ClipboardList size={18} aria-hidden /></span>
                <div><h2 className="font-bold">Appointment Purpose <span className="text-red-500" aria-hidden>*</span></h2><p className="text-sm text-slate-500 dark:text-slate-400">Let us know the reason for your appointment.</p></div>
              </div>
              <textarea {...register("purpose")} rows={4} maxLength={500} aria-label="Appointment purpose" placeholder="Type your appointment purpose here..."
                className={`mt-4 w-full rounded-xl border bg-white p-3 transition placeholder:text-slate-400 focus-visible:border-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500/40 dark:bg-slate-900 ${errors.purpose ? bad : ok}`} />
              <div className="mt-1 flex justify-between text-sm">
                <span role="alert" className="text-red-600 dark:text-red-400">{errors.purpose?.message}</span>
                <span className="text-slate-500" aria-live="polite">{purpose.length}/500</span>
              </div>
            </div>
          </div>

          <div className={box}>
            <div className="mb-6 flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-950"><User size={26} aria-hidden /></span>
              <div><h2 className="text-2xl font-bold">Your Information</h2><p className="text-slate-600 dark:text-slate-300">Please provide your details to book an appointment.</p></div>
            </div>

            <div className="space-y-4">
              <Row id="businessName" label="Business name" icon={Building2} error={errors.businessName?.message}>
                <input id="businessName" {...register("businessName")} autoComplete="organization" placeholder="Enter business name" className={`${field} ${errors.businessName ? bad : ok}`} />
              </Row>
              <Row id="ownerName" label="Owner complete name" icon={UserRound} error={errors.ownerName?.message}>
                <input id="ownerName" {...register("ownerName")} autoComplete="name" placeholder="Enter owner complete name" className={`${field} ${errors.ownerName ? bad : ok}`} />
              </Row>
              <Row id="email" label="Email address" icon={Mail} error={errors.email?.message}>
                <input id="email" type="email" {...register("email")} autoComplete="email" readOnly aria-readonly title="Taken from your account" placeholder="Enter email address" className={`${field} ${errors.email ? bad : ok}`} />
              </Row>
              <Row id="phone" label="Contact Number" icon={Phone} error={errors.phone?.message}>
                <input id="phone" type="tel" {...register("phone")} autoComplete="tel" placeholder="Enter contact number" className={`${field} ${errors.phone ? bad : ok}`} />
              </Row>

              <div>
                <span id="bt-label" className="mb-1.5 block text-sm font-semibold">Business Type <span className="text-red-500" aria-hidden>*</span></span>
                <Controller name="businessType" control={control} render={({ field: f }) => <BusinessTypeSelect value={f.value} onChange={f.onChange} invalid={!!errors.businessType} />} />
                {errors.businessType && <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.businessType.message}</p>}
                {type === "Other" && (
                  <div className="mt-3">
                    <input aria-label="Your business type" {...register("customType")} placeholder="Describe your business type" className={`${field} !pl-3 ${errors.customType ? bad : ok}`} />
                    {errors.customType && <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.customType.message}</p>}
                  </div>
                )}
              </div>

              <Row id="businessAddress" label="Business address" icon={MapPin} error={errors.businessAddress?.message}>
                <input id="businessAddress" {...register("businessAddress")} autoComplete="street-address" placeholder="Enter business address" className={`${field} ${errors.businessAddress ? bad : ok}`} />
              </Row>

              <Row id="info" label="Additional Information" icon={Info} required={false} error={errors.info?.message}>
                <textarea id="info" rows={3} maxLength={500} {...register("info")} placeholder="Anything else we should know?" className={`${field} h-auto py-3 ${errors.info ? bad : ok}`} />
              </Row>
            </div>

            {dateFrom && dateTo && (
              <dl className="mt-5 grid gap-1 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900/60" aria-label="Booking summary">
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Dashboard access</dt><dd className="text-right font-medium">{formatLong(dateFrom)} to {formatLong(dateTo)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Duration</dt><dd className="font-medium">{daysInclusive(dateFrom, dateTo)} calendar day(s)</dd></div>
              </dl>
            )}
            {notice && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">{notice}</p>}

            <button type="submit" disabled={isSubmitting}
              className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#2196F3] to-[#7C3AED] text-lg font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0 motion-reduce:transition-none">
              {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <CalendarCheck aria-hidden />}
              {isSubmitting ? "Sending..." : "Request Appointment"}
              {!isSubmitting && <ArrowRight aria-hidden />}
            </button>
            <p className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-slate-500 dark:text-slate-400"><Lock size={13} aria-hidden />Your information will only be used for appointment purposes.</p>
          </div>
        </form>

        <ul className="mt-8 grid gap-5 sm:grid-cols-3">
          {[[CalendarDays, "Easy Booking", "In just a few clicks"], [Clock, "Save Time", "Pick what works for you"], [Shield, "Reliable Service", "We're here to help"]].map(([Icon, t, d]) => {
            const I = Icon as LucideIcon;
            return <li key={t as string} className="flex items-center gap-3"><I className="h-9 w-9 text-blue-600" aria-hidden /><div><p className="font-semibold">{t as string}</p><p className="text-sm text-slate-500 dark:text-slate-400">{d as string}</p></div></li>;
          })}
        </ul>
        <p className="mt-2 text-right text-xl italic text-blue-600" style={{ fontFamily: "'Segoe Script','Brush Script MT',cursive" }}>See you soon!</p>
      </div>
    </div>
  );
}
