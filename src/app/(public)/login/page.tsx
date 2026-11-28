import type { Metadata } from "next";
import { FormCard } from "@/components/FormCard";
import { muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Login" };

export default function Login() {
  return (
    <section className="mx-auto max-w-md px-4 pb-8 pt-14">
      <h1 className="text-3xl font-bold tracking-tight">Login</h1>
      <p className={`mb-6 mt-2 ${muted}`}>For business owners, managers, employees and administrators.</p>
      <FormCard submit="Log in" note="Login opens in Phase 3. If you need to reset a password, contact us." fields={[
        { name: "identifier", label: "Username or email", required: true },
        { name: "password", label: "Password", type: "password", required: true },
      ]} />
      <p className={`mt-4 text-sm ${muted}`}>Customers do not need to log in. Scan your business&apos;s QR code instead.</p>
    </section>
  );
}
