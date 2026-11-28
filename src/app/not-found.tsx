import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { btnPrimary, muted } from "@/lib/ui";

export default function NotFound() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Page not found</h1>
        <p className={`mb-8 mt-3 ${muted}`}>The page you are looking for does not exist or has moved.</p>
        <Link href="/" className={btnPrimary}>Back to home</Link>
      </section>
    </PublicShell>
  );
}
