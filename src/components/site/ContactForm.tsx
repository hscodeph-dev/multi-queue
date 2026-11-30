"use client";
import { useState } from "react";
import { AlertTriangle, FileText, Mail, MessageSquare, Phone, Send, User, Lock } from "lucide-react";
import { z } from "zod";
import { site } from "@/lib/site";
import { btnOutline, btnPrimary, input } from "@/lib/ui";

const subjects = ["General question", "Booking an appointment", "Technical support", "Account or access", "Other"];
const schema = z.object({
  name: z.string().trim().min(2, "Enter your complete name").max(120),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  phone: z.string().trim().max(30).refine((v) => !v || /^\+?[0-9][0-9\s()-]{6,18}$/.test(v), "Enter a valid contact number"),
  subject: z.string().min(1, "Select a subject"),
  message: z.string().trim().min(10, "Please write at least 10 characters").max(500, "Maximum 500 characters"),
});

export function ContactForm() {
  const [v, setV] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const r = schema.safeParse(v);
  const err: Record<string, string> = {};
  if (!r.success) for (const i of r.error.issues) if (!err[String(i.path[0])]) err[String(i.path[0])] = i.message;
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV((o) => ({ ...o, [k]: e.target.value }));
  const show = (k: string) => (touched && err[k] ? err[k] : null);
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(v.subject || "Question")}&body=${encodeURIComponent(`${v.message}\n\n${v.name}\n${v.email}${v.phone ? `\n${v.phone}` : ""}`)}`;
  const f = (k: keyof typeof v, label: string, Icon: typeof User, o: { req?: boolean; type?: string; ph: string }) => (
    <div><label htmlFor={`c-${k}`} className="mb-1.5 block text-sm font-semibold">{label} {o.req === false ? <span className="font-normal text-slate-500">(Optional)</span> : <span className="text-red-500" aria-hidden>*</span>}</label>
      <div className="relative"><Icon size={18} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" aria-hidden />
        <input id={`c-${k}`} type={o.type ?? "text"} value={v[k]} onChange={set(k)} placeholder={o.ph} aria-invalid={!!show(k)} className={`${input} h-12 pl-11 ${show(k) ? "!border-red-500" : ""}`} /></div>
      {show(k) && <p role="alert" className="mt-1 text-sm text-red-600">{show(k)}</p>}</div>
  );
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setTouched(true); if (r.success) setSent(true); }} className="space-y-4">
      {f("name", "Your name", User, { ph: "Enter your complete name" })}{f("email", "Email address", Mail, { type: "email", ph: "Enter your email address" })}
      {f("phone", "Contact number", Phone, { req: false, type: "tel", ph: "Enter your contact number" })}
      <div><label htmlFor="c-subject" className="mb-1.5 block text-sm font-semibold">Subject <span className="text-red-500" aria-hidden>*</span></label>
        <div className="relative"><FileText size={18} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" aria-hidden />
          <select id="c-subject" value={v.subject} onChange={set("subject")} className={`${input} h-12 pl-11 ${show("subject") ? "!border-red-500" : ""}`}><option value="">Select a subject</option>{subjects.map((s) => <option key={s}>{s}</option>)}</select></div>
        {show("subject") && <p role="alert" className="mt-1 text-sm text-red-600">{show("subject")}</p>}</div>
      <div><label htmlFor="c-message" className="mb-1.5 block text-sm font-semibold">Message <span className="text-red-500" aria-hidden>*</span></label>
        <textarea id="c-message" rows={5} maxLength={500} value={v.message} onChange={set("message")} placeholder="Type your message here..." aria-invalid={!!show("message")} className={`${input} ${show("message") ? "!border-red-500" : ""}`} />
        <div className="mt-1 flex justify-between text-sm"><span role="alert" className="text-red-600">{show("message")}</span><span className="text-slate-500" aria-live="polite">{v.message.length}/500</span></div></div>
      {sent && (
        <div role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={16} aria-hidden />Your message was not sent</p>
          <p className="mt-1">Online delivery for this form is not connected yet, so nothing was submitted. You can send the same message by email instead.</p>
          <a href={mailto} className={`${btnOutline} mt-3 !py-2 text-sm`}><MessageSquare size={16} aria-hidden />Open in my email app</a>
        </div>
      )}
      <button type="submit" className={`${btnPrimary} h-12 w-full`}><Send size={18} aria-hidden />Send message</button>
      <p className="flex items-center gap-2 text-xs text-slate-500"><Lock size={13} aria-hidden />Your information is secure and will only be used for inquiry purposes.</p>
    </form>
  );
}
