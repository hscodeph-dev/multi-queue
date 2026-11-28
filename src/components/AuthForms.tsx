"use client";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { loginAction, setPasswordAction } from "@/app/actions/auth";
import { btnPrimary, card, input } from "@/lib/ui";

function Err({ text }: { text?: string }) {
  return text ? <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">{text}</p> : null;
}
function Submit({ pending, label }: { pending: boolean; label: string }) {
  return (
    <button type="submit" disabled={pending} className={`${btnPrimary} w-full disabled:cursor-wait disabled:opacity-70`}>
      {pending && <Loader2 size={18} className="animate-spin" aria-hidden />}{pending ? "Please wait..." : label}
    </button>
  );
}
const L = ({ id, children }: { id: string; children: string }) => <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{children}</label>;

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className={`${card} space-y-4`}>
      <div><L id="identifier">Username or email</L><input id="identifier" name="identifier" required autoComplete="username" maxLength={254} className={input} /></div>
      <div><L id="password">Password</L><input id="password" name="password" type="password" required autoComplete="current-password" maxLength={200} className={input} /></div>
      <Err text={state?.error} />
      <Submit pending={pending} label="Log in" />
    </form>
  );
}

export function SetPasswordForm() {
  const [state, action, pending] = useActionState(setPasswordAction, undefined);
  return (
    <form action={action} className={`${card} space-y-4`}>
      <div><L id="password">New password</L><input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className={input} />
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">At least 10 characters, with a letter and a number.</p></div>
      <div><L id="confirm">Confirm password</L><input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={input} /></div>
      <Err text={state?.error} />
      <Submit pending={pending} label="Save password" />
    </form>
  );
}
