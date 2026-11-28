"use client";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Building2, CalendarDays, CalendarCheck, Clock, Info, Loader2, Lock, Mail, Phone, Shield, ClipboardList, User, UserRound, type LucideIcon } from "lucide-react";
import { Calendar } from "./Calendar";
import { BusinessTypeSelect } from "./BusinessTypeSelect";
import { bookingSchema, formatLong, slotsFor, submitAppointment, type BookingData } from "@/lib/booking";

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

export function BookingPage() {
  const [now, setNow] = useState<Date | null>(null);
  const [notice, setNotice] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);
  useEffect(() => setNow(new Date()), []);

  const { register, control, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<BookingData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { businessName: "", ownerName: "", email: "", phone: "", businessType: "", customType: "", date: "", time: "", purpose: "", info: "" },
  });
  const date = watch("date"), type = watch("businessType"), purpose = watch("purpose");
  const slots = useMemo(() => (date && now ? slotsFor(date, now) : []), [date, now]);

  async function onSubmit(data: BookingData) {
    setNotice(null);
    const r = await submitAppointment(data);
    if (r.ok) setNotice({ kind: "success", text: `Request received. Your reference is ${r.reference}.` });
    else setNotice({ kind: r.code === "NOT_IMPLEMENTED" ? "info" : "error", text: r.message });
  }

  return (
    <div className="bg-gradient-to-b from-sky-50 via-blue-50 to-indigo-50 px-3 py-8 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl rounded-3xl bg-white/70 p-4 shadow-xl ring-1 ring-slate-200/60 backdrop-blur dark:bg-slate-800/50 dark:ring-slate-700 sm:p-8">
        <header className="mb-8 flex items-start gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#4DA3FF] to-[#2196F3] text-white shadow-lg sm:h-[72px] sm:w-[72px]"><CalendarDays className="h-7 w-7 sm:h-9 sm:w-9" aria-hidden /></span>
          <div className="flex-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1B4D] dark:text-white sm:text-5xl">
              Book an <span className="bg-gradient-to-r from-[#2196F3] to-[#7C3AED] bg-clip-text text-transparent">Appointment</span>
            </h1>
            <p className="mt-1 text-slate-600 dark:text-slate-300">Choose a date, fill in your details, and we&apos;ll take care of the rest.</p>
          </div>
          <div className="hidden text-right text-sm text-blue-900 dark:text-blue-200 md:block">
            <p className="flex items-center justify-end gap-3">Your Time Matters <span className="h-0.5 w-8 rounded bg-gradient-to-r from-[#2196F3] to-[#7C3AED]" aria-hidden /></p>
            <p className="mt-3">We&apos;re here to assist you.</p>
          </div>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className={box}>
            {now ? <Calendar now={now} value={date} onChange={(d) => { setValue("date", d, { shouldValidate: true }); setValue("time", ""); }} />
              : <div className="h-[420px] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-700" aria-label="Loading calendar" />}
            {errors.date && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.date.message}</p>}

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
                <input id="email" type="email" {...register("email")} autoComplete="email" placeholder="Enter email address" className={`${field} ${errors.email ? bad : ok}`} />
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

              <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm dark:bg-slate-900/60" aria-live="polite">
                <span className="font-semibold">Preferred date: </span>{date ? formatLong(date) : <span className="text-slate-500">Select a date from the calendar</span>}
              </div>

              <Row id="time" label="Preferred appointment time" icon={Clock} error={errors.time?.message}>
                <select id="time" {...register("time")} disabled={!date} className={`${field} appearance-none disabled:opacity-60 ${errors.time ? bad : ok}`}>
                  <option value="">{date ? "Select time" : "Select a date first"}</option>
                  {slots.map((s) => <option key={s.value} value={s.value} disabled={s.disabled}>{s.label}{s.disabled ? " (unavailable)" : ""}</option>)}
                </select>
              </Row>
              {date && <p className="-mt-2 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400"><Info size={14} className="mt-0.5 shrink-0" aria-hidden />Times follow the default schedule. Booked-slot checking starts in Phase 5.</p>}

              <Row id="info" label="Additional Information" icon={Info} required={false} error={errors.info?.message}>
                <textarea id="info" rows={3} maxLength={500} {...register("info")} placeholder="Anything else we should know?" className={`${field} h-auto py-3 ${errors.info ? bad : ok}`} />
              </Row>
            </div>

            {notice && (
              <p role={notice.kind === "error" ? "alert" : "status"} className={`mt-5 rounded-xl px-4 py-3 text-sm ${notice.kind === "success" ? "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200" : notice.kind === "error" ? "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200" : "bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100"}`}>{notice.text}</p>
            )}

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
