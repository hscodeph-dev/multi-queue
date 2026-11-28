import type { Metadata } from "next";
import Link from "next/link";
import { card, muted } from "@/lib/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Forgot password" };

export default function Forgot() {
  return (
    <section className="mx-auto max-w-md px-4 pb-8 pt-14">
      <h1 className="text-3xl font-bold tracking-tight">Forgot your password?</h1>
      <div className={`${card} mt-6 space-y-3`}>
        <p>For your security, passwords are reset by the platform administrator after they verify your identity.</p>
        <p className={muted}>Contact us at {site.email} or {site.phone}. If your request is approved, you will receive an email with a secure link to create a new password.</p>
      </div>
      <Link href="/login" className="mt-4 inline-block text-sm text-primary hover:underline">Back to login</Link>
    </section>
  );
}
