import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/account/AccountForms";
import { getSession } from "@/lib/auth";
import { muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Register Account" };

export default async function Register() {
  if (await getSession()) redirect("/account/dashboard");
  return (
    <section className="mx-auto max-w-2xl px-4 pb-8 pt-14">
      <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
      <p className={`mb-6 mt-2 ${muted}`}>Register to book appointments and track your requests. Registering does not give Queue Dashboard access; that needs approval.</p>
      <RegisterForm />
    </section>
  );
}
