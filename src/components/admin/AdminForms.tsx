"use client";
import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { approveAppointment, grantAccess, modifyAccessPeriod, rejectAppointment, setSuspended, updateBusiness, type ActionState } from "@/app/actions/admin";
import { btnGhost, btnPrimary, card, input } from "@/lib/ui";

type A = (s: ActionState, f: FormData) => Promise<ActionState>;
const lbl = "mb-1.5 block text-sm font-medium";

function Result({ s }: { s: ActionState }) {
  if (!s) return null;
  return (
    <div role={s.error ? "alert" : "status"} className={`rounded-xl px-3 py-2 text-sm ${s.error ? "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200" : "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200"}`}>
      {s.error ?? s.message}
      {s.link && <input readOnly value={s.link} onFocus={(e) => e.currentTarget.select()} aria-label="One-time setup link" className={`${input} mt-2 font-mono text-xs`} />}
    </div>
  );
}

/** Two-step confirmation: the first click asks, the second click submits. */
function ConfirmSubmit({ label, pending, danger }: { label: string; pending: boolean; danger?: boolean }) {
  const [ask, setAsk] = useState(false);
  if (pending) return <button disabled className={`${btnPrimary} opacity-70`}><Loader2 size={16} className="animate-spin" aria-hidden />Working...</button>;
  if (!ask) return <button type="button" onClick={() => setAsk(true)} className={danger ? `${btnGhost} !border-red-300 !text-red-700` : btnPrimary}>{label}</button>;
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm">
      <span className="text-sm font-medium">Are you sure?</span>
      <button type="submit" className={danger ? "inline-flex rounded-xl bg-danger px-4 py-2 font-medium text-white" : btnPrimary}>Yes, {label.toLowerCase()}</button>
      <button type="button" onClick={() => setAsk(false)} className={btnGhost}>Cancel</button>
    </div>
  );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className={`${card} space-y-4`}><h2 className="text-lg font-semibold">{title}</h2>{children}</section>;
}
const Field = ({ id, label, ...p }: React.InputHTMLAttributes<HTMLInputElement> & { id: string; label: string }) =>
  <div><label htmlFor={id} className={lbl}>{label}</label><input id={id} name={p.name ?? id} className={input} {...p} /></div>;

export function ApproveForm(p: { appointmentId: string; username: string; slug: string; startDate: string; lastDate: string; hasAccount: boolean }) {
  const [s, a, pending] = useActionState(approveAppointment as A, undefined);
  return (
    <form action={a}><Box title="Approved access dates">
      <input type="hidden" name="appointmentId" value={p.appointmentId} />
      <div className="grid gap-4 sm:grid-cols-2">
        {!p.hasAccount && <Field id="username" label="Username for the new login" defaultValue={p.username} required />}
        <Field id="slug" label="Web address (/q/...)" defaultValue={p.slug} required />
        <Field id="startDate" label="Activation date" type="date" defaultValue={p.startDate} required />
        <Field id="lastDate" label="Expiration date (last day of access)" type="date" defaultValue={p.lastDate} required />
      </div>
      <div><label htmlFor="notes" className={lbl}>Approval notes (shown to the owner)</label><textarea id="notes" name="notes" rows={2} maxLength={500} className={input} /></div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{p.hasAccount ? "The owner already has an account, so no new login or password link is created. They use their existing login." : "Creates the business and a new login, then emails a one-time password-setup link."}</p>
      <Result s={s} />
      {!s?.ok && <ConfirmSubmit label="Approve" pending={pending} />}
    </Box></form>
  );
}

export function RejectForm({ appointmentId }: { appointmentId: string }) {
  const [s, a, pending] = useActionState(rejectAppointment as A, undefined);
  return (
    <form action={a}><Box title="Reject">
      <input type="hidden" name="appointmentId" value={appointmentId} />
      <div><label htmlFor="reason" className={lbl}>Reason (kept in the audit log)</label><textarea id="reason" name="reason" rows={2} maxLength={300} className={input} /></div>
      <Result s={s} />
      {!s?.ok && <ConfirmSubmit label="Reject" pending={pending} danger />}
    </Box></form>
  );
}

export function BusinessForm(p: { businessId: string; name: string; contactNumber: string; businessType: string; address: string }) {
  const [s, a, pending] = useActionState(updateBusiness as A, undefined);
  return (
    <form action={a}><Box title="Business details">
      <input type="hidden" name="businessId" value={p.businessId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Business name" defaultValue={p.name} required />
        <Field id="contactNumber" label="Contact number" defaultValue={p.contactNumber} />
        <Field id="businessType" label="Business type" defaultValue={p.businessType} required />
        <Field id="address" label="Address" defaultValue={p.address} required />
      </div>
      <Result s={s} />
      <button disabled={pending} className={`${btnPrimary} disabled:opacity-70`}>{pending ? "Saving..." : "Save details"}</button>
    </Box></form>
  );
}

export function AccessForm({ businessId, startDate, lastDate }: { businessId: string; startDate: string; lastDate: string }) {
  const [s, a, pending] = useActionState(grantAccess as A, undefined);
  return (
    <form action={a}><Box title="Add or extend access">
      <input type="hidden" name="businessId" value={businessId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="startDate" label="Starts" type="date" defaultValue={startDate} required />
        <Field id="lastDate" label="Last day of access" type="date" defaultValue={lastDate} required />
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">Adds a new access period. Earlier periods stay in the history.</p>
      <Result s={s} />
      <ConfirmSubmit label="Add access" pending={pending} />
    </Box></form>
  );
}

export function SuspendForm({ businessId, suspended }: { businessId: string; suspended: boolean }) {
  const [s, a, pending] = useActionState(setSuspended as A, undefined);
  return (
    <form action={a}><Box title={suspended ? "Reactivate" : "Suspend"}>
      <input type="hidden" name="businessId" value={businessId} /><input type="hidden" name="suspend" value={suspended ? "0" : "1"} />
      <p className="text-sm text-slate-600 dark:text-slate-300">{suspended ? "Restores access if the business is inside an access period." : "Immediately blocks the business from operating. Records are kept."}</p>
      <Result s={s} />
      <ConfirmSubmit label={suspended ? "Reactivate" : "Suspend"} pending={pending} danger={!suspended} />
    </Box></form>
  );
}

export function PeriodEditor({ businessId, periodId, startDate, lastDate }: { businessId: string; periodId: string; startDate: string; lastDate: string }) {
  const [s, a, pending] = useActionState(modifyAccessPeriod as A, undefined);
  return (
    <form action={a} className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <input type="hidden" name="businessId" value={businessId} /><input type="hidden" name="periodId" value={periodId} />
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field id={`s-${periodId}`} name="startDate" label="Starts" type="date" defaultValue={startDate} required />
        <Field id={`l-${periodId}`} name="lastDate" label="Last day" type="date" defaultValue={lastDate} required />
        <button disabled={pending} className={`${btnGhost} !py-2.5`}>{pending ? "Saving..." : "Save"}</button>
      </div>
      <Result s={s} />
    </form>
  );
}
