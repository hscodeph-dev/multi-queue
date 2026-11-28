import { card, muted } from "@/lib/ui";
import type { Session } from "@/lib/auth";

export function Placeholder({ session, title, phase }: { session: Session; title: string; phase: string }) {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <div className={card}>
        <p>Welcome, <strong>{session.fullName}</strong>. You are signed in.</p>
        {session.memberships.length > 0 && (
          <ul className={`mt-3 space-y-1 text-sm ${muted}`}>
            {session.memberships.map((m) => <li key={m.business_id}>{m.businesses?.name ?? "Business"}: {m.businesses?.status ?? "unknown"}</li>)}
          </ul>
        )}
      </div>
      <p className={muted}>This area&apos;s tools are built in {phase}.</p>
    </section>
  );
}
