import { markNotificationsRead } from "@/app/actions/account";
import { ErrorPanel, PageHeading } from "@/components/admin/ui";
import { requireAccount } from "@/lib/auth";
import { fmtDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { btnGhost, card, muted } from "@/lib/ui";

export const metadata = { title: "Notifications" };

export default async function Page() {
  await requireAccount();
  const { data, error } = await (await createClient()).from("notifications").select("id, title, body, read_at, created_at").order("created_at", { ascending: false }).limit(50);
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeading title="Notifications" subtitle="Updates about your appointments and access." />
        {(data ?? []).some((n) => !n.read_at) && <form action={markNotificationsRead}><button className={btnGhost}>Mark all as read</button></form>}
      </div>
      {error && <ErrorPanel message={error.message} />}
      {(data ?? []).length === 0 && !error ? <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-600">You are all caught up.</div> : (
        <ul className="space-y-3">{(data ?? []).map((n) => (
          <li key={n.id} className={`${card} !p-4`}><div className="flex items-center gap-2">{!n.read_at && <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />}<p className="font-medium">{n.title}</p></div>
            {n.body && <p className={`mt-1 text-sm ${muted}`}>{n.body}</p>}<p className={`mt-2 text-xs ${muted}`}>{fmtDateTime(n.created_at)}</p></li>
        ))}</ul>
      )}
    </>
  );
}
