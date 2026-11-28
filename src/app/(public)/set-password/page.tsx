import type { Metadata } from "next";
import Link from "next/link";
import { SetPasswordForm } from "@/components/AuthForms";
import { getSession } from "@/lib/auth";
import { card, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Create your password" };

export default async function SetPassword() {
  const session = await getSession();
  return (
    <section className="mx-auto max-w-md px-4 pb-8 pt-14">
      <h1 className="text-3xl font-bold tracking-tight">Create your password</h1>
      {session ? (
        <><p className={`mb-6 mt-2 ${muted}`}>Choose a new password for {session.email}.</p><SetPasswordForm /></>
      ) : (
        <div className={`${card} mt-6 space-y-3`}>
          <p>This link is invalid or has expired.</p>
          <p className={muted}>Ask your administrator to send a new one, then open it again.</p>
          <Link href="/login" className="text-sm text-primary hover:underline">Back to login</Link>
        </div>
      )}
    </section>
  );
}
