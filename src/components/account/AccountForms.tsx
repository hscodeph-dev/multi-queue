"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowRight, AtSign, Building2, Check, Eye, EyeOff, Loader2, Lock, Mail, Phone, Tag, User, X, type LucideIcon } from "lucide-react";
import { accountLoginAction, cancelAppointmentAction, changePasswordAction, checkUsername, registerAction, requestExtensionAction, updateProfileAction, type AccState } from "@/app/actions/account";
import { registerSchema } from "@/lib/auth-schemas";
import { businessTypes } from "@/lib/booking";
import { btnGhost, card, input } from "@/lib/ui";

type A = (s: AccState, f: FormData) => Promise<AccState>;
const lbl = "mb-1.5 block text-sm font-medium";
const grad = "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3 font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0";

function Msg({ s }: { s: AccState }) {
  if (!s || (!s.error && !s.message)) return null;
  return <p role={s.error ? "alert" : "status"} className={`rounded-xl px-3 py-2 text-sm ${s.error ? "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200" : "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200"}`}>{s.error ?? s.message}</p>;
}
function Go({ pending, label }: { pending: boolean; label: string }) {
  return <button type="submit" disabled={pending} className={grad}>{pending && <Loader2 size={18} className="animate-spin" aria-hidden />}{pending ? "Please wait..." : label}</button>;
}
function Pw({ id, name, label, value, onChange, onBlur, auto }: { id: string; name: string; label: string; value?: string; onChange?: (v: string) => void; onBlur?: () => void; auto: string }) {
  const [show, setShow] = useState(false);
  return (
    <div><label htmlFor={id} className={lbl}>{label}</label>
      <div className="relative">
        <input id={id} name={name} type={show ? "text" : "password"} required autoComplete={auto} className={`${input} pr-11`} {...(onChange ? { value, onChange: (e) => onChange(e.target.value) } : {})} onBlur={onBlur} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-3 text-slate-500">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
    </div>
  );
}

function IconPw({ id, name, label, value, onChange, onBlur, auto, ph }: { id: string; name: string; label: string; value?: string; onChange?: (v: string) => void; onBlur?: () => void; auto: string; ph: string }) {
  const [show, setShow] = useState(false);
  return (
    <div><label htmlFor={id} className={lbl}>{label} <span className="text-red-500" aria-hidden>*</span></label>
      <div className="relative"><Lock size={18} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" aria-hidden />
        <input id={id} name={name} type={show ? "text" : "password"} required autoComplete={auto} placeholder={ph} className={`${input} h-12 pl-11 pr-11`} {...(onChange ? { value, onChange: (e) => onChange(e.target.value) } : {})} onBlur={onBlur} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
    </div>
  );
}

export function AccountLoginForm({ next }: { next?: string }) {
  const [s, a, pending] = useActionState(accountLoginAction, undefined);
  return (
    <form action={a} className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <div><label htmlFor="identifier" className={lbl}>Email or Username <span className="text-red-500" aria-hidden>*</span></label>
        <div className="relative"><Mail size={18} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" aria-hidden />
          <input id="identifier" name="identifier" required autoComplete="username" maxLength={254} placeholder="Enter your email or username" className={`${input} h-12 pl-11`} /></div></div>
      <IconPw id="password" name="password" label="Password" auto="current-password" ph="Enter your password" />
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="remember" defaultChecked className="h-4 w-4 accent-[#2563EB]" />Remember session</label>
        <Link href="/forgot-password" className="font-medium text-primary hover:underline">Forgot password?</Link>
      </div>
      <Msg s={s} />
      <button type="submit" disabled={pending} className={`${grad} h-12`}>{pending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : null}{pending ? "Please wait..." : <>Login to Your Account <ArrowRight size={18} aria-hidden /></>}</button>
    </form>
  );
}

const strengthLabels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const strength = (p: string) => Math.min(4, [p.length >= 10, /[a-z]/.test(p) && /[A-Z]/.test(p), /[0-9]/.test(p), /[^A-Za-z0-9]/.test(p), p.length >= 14].filter(Boolean).length);

export function RegisterForm({ next }: { next?: string }) {
  const [s, a, pending] = useActionState(registerAction, undefined);
  const [v, setV] = useState({ fullName: "", email: "", phone: "", username: "", businessName: "", businessType: "", password: "", confirm: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [agree, setAgree] = useState(false);
  const [uname, setUname] = useState<null | boolean>(null);
  const set = (k: keyof typeof v) => (val: string) => setV((o) => ({ ...o, [k]: val }));
  const touch = (k: string) => () => setTouched((o) => ({ ...o, [k]: true }));
  const parsed = registerSchema.safeParse(v);
  const err: Record<string, string> = {};
  if (!parsed.success) for (const i of parsed.error.issues) { const k = String(i.path[0]); if (!err[k]) err[k] = i.message; }
  const shown = (k: string) => (touched[k] && err[k] ? err[k] : null);
  const st = strength(v.password);
  const ic = (k: keyof typeof v, label: string, Icon: LucideIcon, ph: string, o: { type?: string; auto?: string; required?: boolean } = {}) => (
    <div><label htmlFor={k} className={lbl}>{label}{o.required === false ? <span className="font-normal text-slate-500"> (optional)</span> : <span className="text-red-500" aria-hidden> *</span>}</label>
      <div className="relative"><Icon size={18} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" aria-hidden />
        <input id={k} name={k} type={o.type ?? "text"} value={v[k]} autoComplete={o.auto} placeholder={ph} onChange={(e) => set(k)(e.target.value)}
          onBlur={async () => { touch(k)(); if (k === "username" && !err.username) setUname((await checkUsername(v.username)).available); }} aria-invalid={!!shown(k)} className={`${input} h-12 pl-11 ${shown(k) ? "!border-red-500" : ""}`} /></div>
      {shown(k) && <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{shown(k)}</p>}
      {k === "username" && !shown(k) && uname !== null && <p className={`mt-1 flex items-center gap-1 text-sm ${uname ? "text-emerald-600" : "text-red-600"}`}>{uname ? <Check size={14} /> : <X size={14} />}{uname ? "Username is available" : "That username is taken"}</p>}
    </div>
  );
  if (s?.ok) return <div className="py-6 text-center"><Check className="mx-auto text-emerald-500" size={44} aria-hidden /><h2 className="mt-3 text-xl font-semibold">Verify your email</h2><p className="mt-2 text-slate-500">{s.message}</p><Link href="/account/login" className={`${btnGhost} mt-5`}>Back to login</Link></div>;
  return (
    <form action={a} noValidate onSubmit={(e) => { if (!parsed.success || uname === false || !agree) { e.preventDefault(); setTouched(Object.fromEntries(Object.keys(v).map((k) => [k, true]))); setTouched((o) => ({ ...o, agree: true })); } }} className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <p className="font-semibold">Personal Information</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {ic("fullName", "Complete Name", User, "Enter your complete name", { auto: "name" })}{ic("email", "Email Address", Mail, "Enter your email address", { type: "email", auto: "email" })}
        {ic("phone", "Contact Number", Phone, "Enter your contact number", { type: "tel", auto: "tel" })}{ic("username", "Username", AtSign, "Choose a username", { auto: "username" })}
        <div><IconPw id="password" name="password" label="Password" auto="new-password" ph="Create a password" value={v.password} onChange={set("password")} onBlur={touch("password")} />
          {shown("password") && <p role="alert" className="mt-1 text-sm text-red-600">{shown("password")}</p>}</div>
        <div><IconPw id="confirm" name="confirm" label="Confirm Password" auto="new-password" ph="Confirm your password" value={v.confirm} onChange={set("confirm")} onBlur={touch("confirm")} />
          {shown("confirm") && <p role="alert" className="mt-1 text-sm text-red-600">{shown("confirm")}</p>}</div>
      </div>
      <div aria-live="polite"><div className="flex gap-1.5">{[1, 2, 3, 4].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${st >= n ? ["", "bg-red-500", "bg-amber-500", "bg-blue-500", "bg-emerald-500"][st] : "bg-slate-200 dark:bg-slate-700"}`} />)}</div>
        <div className="mt-1 flex justify-between text-xs text-slate-500"><span>Password strength{v.password ? `: ${strengthLabels[st]}` : ""}</span><span>At least 10 characters, with a letter and a number.</span></div></div>
      <hr className="border-slate-200 dark:border-slate-700" />
      <p className="font-semibold">Business Information <span className="font-normal text-slate-500">(Optional)</span></p>
      <div className="grid gap-4 sm:grid-cols-2">
        {ic("businessName", "Business Name", Building2, "Enter your business name", { required: false, auto: "organization" })}
        <div><label htmlFor="businessType" className={lbl}>Business Type</label>
          <div className="relative"><Tag size={18} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" aria-hidden />
            <select id="businessType" name="businessType" value={v.businessType} onChange={(e) => set("businessType")(e.target.value)} className={`${input} h-12 pl-11`}><option value="">Select business type</option>{businessTypes.map((t) => <option key={t}>{t}</option>)}</select></div></div>
      </div>
      <div><label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={!!touched.agree && !agree} className="mt-0.5 h-5 w-5 accent-[#2563EB]" />
        <span>I agree to the <Link href="/terms" className="text-primary hover:underline" target="_blank">Terms and Conditions</Link> and <Link href="/privacy" className="text-primary hover:underline" target="_blank">Privacy Policy</Link></span></label>
        {touched.agree && !agree && <p role="alert" className="mt-1 text-sm text-red-600">Please accept the Terms and Privacy Policy to continue.</p>}</div>
      <Msg s={s} />
      <button type="submit" disabled={pending} className={`${grad} h-12`}>{pending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : null}{pending ? "Please wait..." : <>Create Account <ArrowRight size={18} aria-hidden /></>}</button>
      <p className="text-center text-sm text-slate-500">Already have an account? <Link href="/account/login" className="font-medium text-primary hover:underline">Log in</Link></p>
    </form>
  );
}

export function ProfileForm(p: { fullName: string; email: string; phone: string; businessName: string; businessType: string }) {
  const [s, a, pending] = useActionState(updateProfileAction as A, undefined);
  const f = (id: string, label: string, def: string, o: { req?: boolean; ro?: boolean } = {}) => <div><label htmlFor={id} className={lbl}>{label}</label><input id={id} name={id} defaultValue={def} readOnly={o.ro} required={o.req} className={`${input} ${o.ro ? "opacity-70" : ""}`} /></div>;
  return (
    <form action={a} className={`${card} space-y-4`}>
      <div className="grid gap-4 sm:grid-cols-2">
        {f("fullName", "Complete name", p.fullName, { req: true })}{f("email", "Email address (cannot be changed here)", p.email, { ro: true })}
        {f("phone", "Contact number", p.phone, { req: true })}{f("businessName", "Business name", p.businessName)}{f("businessType", "Business type", p.businessType)}
      </div>
      <Msg s={s} /><div className="sm:max-w-xs"><Go pending={pending} label="Save profile" /></div>
    </form>
  );
}

export function PasswordForm() {
  const [s, a, pending] = useActionState(changePasswordAction as A, undefined);
  return (
    <form action={a} className={`${card} space-y-4`}>
      <h2 className="text-lg font-semibold">Change password</h2>
      <Pw id="password" name="password" label="New password" auto="new-password" /><Pw id="confirm" name="confirm" label="Confirm new password" auto="new-password" />
      <Msg s={s} /><div className="sm:max-w-xs"><Go pending={pending} label="Change password" /></div>
    </form>
  );
}

export function ExtensionForm({ businesses, minDate }: { businesses: { id: string; name: string }[]; minDate: string }) {
  const [s, a, pending] = useActionState(requestExtensionAction as A, undefined);
  return (
    <form action={a} className={`${card} space-y-4`}>
      <div><label htmlFor="businessId" className={lbl}>Business</label><select id="businessId" name="businessId" required className={input}>{businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
      <div><label htmlFor="lastDate" className={lbl}>Extend access until (last day)</label><input id="lastDate" name="lastDate" type="date" min={minDate} required className={input} /></div>
      <div><label htmlFor="message" className={lbl}>Message (optional)</label><textarea id="message" name="message" rows={3} maxLength={500} className={input} /></div>
      <Msg s={s} /><div className="sm:max-w-xs"><Go pending={pending} label="Send request" /></div>
    </form>
  );
}

export function CancelForm({ appointmentId }: { appointmentId: string }) {
  const [s, a, pending] = useActionState(cancelAppointmentAction as A, undefined);
  const [ask, setAsk] = useState(false);
  if (s?.ok) return <Msg s={s} />;
  return (
    <form action={a} className="space-y-2">
      <input type="hidden" name="appointmentId" value={appointmentId} />
      {!ask ? <button type="button" onClick={() => setAsk(true)} className={`${btnGhost} !border-red-300 !text-red-700`}>Cancel this request</button> : (
        <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-medium">Are you sure?</span>
          <button disabled={pending} className="inline-flex rounded-xl bg-danger px-4 py-2 font-medium text-white disabled:opacity-70">{pending ? "Cancelling..." : "Yes, cancel request"}</button>
          <button type="button" onClick={() => setAsk(false)} className={btnGhost}>Keep it</button></div>
      )}
      <Msg s={s} />
    </form>
  );
}
