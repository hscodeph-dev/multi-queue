import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getSession, homeFor } from "@/lib/auth";
import { muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Login" };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await getSession();
  if (session) redirect(homeFor(session));
  const { error } = await searchParams;
  return (
    <section className="mx-auto max-w-md px-4 pb-8 pt-14">
      <h1 className="text-3xl font-bold tracking-tight">Queue Dashboard login</h1>
      <p className={`mb-6 mt-2 ${muted}`}>For business owners, managers, employees and administrators.</p>
      {error === "link" && <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">That link is invalid or has expired. Ask your administrator for a new one.</p>}
      <LoginForm />
      <p className="mt-4 text-sm"><Link href="/forgot-password" className="text-primary hover:underline">Forgot your password?</Link></p>
      <p className={`mt-2 text-sm ${muted}`}>Customers do not need to log in. Scan your business&apos;s QR code instead.</p>
    </section>
  );
}
