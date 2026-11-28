import Link from "next/link";
import { Badge } from "@/components/Badge";
import { ExtensionForm } from "@/components/account/AccountForms";
import { PageHeading } from "@/components/admin/ui";
import { nowInTz } from "@/lib/booking";
import { requireAccount } from "@/lib/auth";
import { fmtDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { card, muted } from "@/lib/ui";

export const metadata = { title: "Request Extension" };

export default async function Page() {
  const s = await requireAccount();
  const own = s.memberships.filter((m) => ["business_owner", "business_manager"].includes(m.role) && m.businesses);
  const { data: reqs } = await (await createClient()).from("access_extension_requests").select("id, message, status, created_at").order("created_at", { ascending: false }).limit(10);
  return (
    <div className="max-w-xl space-y-6">
      <PageHeading title="Request Extension" subtitle="Ask the Super Admin to extend your Queue Dashboard access." />
      {own.length === 0
        ? <div className={card}><p>You do not have an approved business yet.</p><Link href="/account/book" className="mt-2 inline-block font-medium text-primary hover:underline">Book an appointment</Link></div>
        : <ExtensionForm businesses={own.map((m) => ({ id: m.business_id, name: m.businesses!.name }))} minDate={nowInTz().date} />}
      {(reqs ?? []).length > 0 && (
        <section className={card}><h2 className="mb-3 text-lg font-semibold">Your requests</h2>
          <ul className="space-y-3 text-sm">{reqs!.map((r) => <li key={r.id} className="flex items-start justify-between gap-3"><span>{r.message}<span className={`block text-xs ${muted}`}>{fmtDateTime(r.created_at)}</span></span><Badge value={r.status} /></li>)}</ul></section>
      )}
    </div>
  );
}
