import { PageHeading } from "@/components/admin/ui";
import { QueueAccessCard } from "@/components/account/QueueAccessCard";
import { getQueueAccess } from "@/lib/account";
import { requireAccount } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Queue Dashboard Access" };

export default async function Page({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const s = await requireAccount();
  const { denied } = await searchParams;
  const qa = await getQueueAccess(await createClient(), s);
  return (
    <div className="max-w-xl">
      <PageHeading title="Queue Dashboard Access" subtitle="Registering an account does not give dashboard access. Access starts after the Super Admin approves your request." />
      {denied && <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">The Queue Dashboard is not available for your account right now. See the status below.</p>}
      <QueueAccessCard qa={qa} detailed />
    </div>
  );
}
