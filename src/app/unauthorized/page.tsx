import { PublicShell } from "@/components/PublicShell";
import { signOutAction } from "@/app/actions/auth";
import { btnGhost, muted } from "@/lib/ui";

export const metadata = { title: "Access denied" };

export default function Unauthorized() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold tracking-tight">You do not have access to this page</h1>
        <p className={`mb-8 mt-3 ${muted}`}>Your account is not set up for this area. Contact your administrator, or sign in with a different account.</p>
        <form action={signOutAction}><button className={btnGhost}>Sign out</button></form>
      </section>
    </PublicShell>
  );
}
