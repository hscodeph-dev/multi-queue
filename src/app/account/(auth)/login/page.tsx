import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountLoginForm } from "@/components/account/AccountForms";
import { getSession } from "@/lib/auth";
import { btnGhost, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Login User Account" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; notice?: string }> }) {
  const s = await getSession();
  if (s) redirect(s.roles.includes("super_admin") ? "/admin" : "/account/dashboard");
  const { next, notice } = await searchParams;
  return (
    <section className="mx-auto max-w-md px-4 pb-8 pt-14">
      <h1 className="text-3xl font-bold tracking-tight">Login to your account</h1>
      <p className={`mb-6 mt-2 ${muted}`}>Manage your appointments and Queue Dashboard access.</p>
      {notice === "booking" && (
        <div role="status" className="mb-5 rounded-2xl bg-blue-50 p-4 text-sm dark:bg-slate-800">
          <p className="font-medium">Please log in or create an account before booking an appointment.</p>
          <div className="mt-3 flex gap-2"><Link href="/account/register" className={`${btnGhost} !py-2`}>Register Account</Link></div>
        </div>
      )}
      <AccountLoginForm next={next} />
      <p className={`mt-4 text-sm ${muted}`}>New here? <Link href="/account/register" className="font-medium text-primary hover:underline">Register Account</Link></p>
      <p className={`mt-1 text-sm ${muted}`}>Staff or approved owners can also use the <Link href="/login" className="text-primary hover:underline">Queue Dashboard login</Link>.</p>
    </section>
  );
}
