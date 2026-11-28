import { PasswordForm } from "@/components/account/AccountForms";
import { PageHeading } from "@/components/admin/ui";
import { requireAccount } from "@/lib/auth";
import { card, muted } from "@/lib/ui";

export const metadata = { title: "Account Settings" };

export default async function Page() {
  const s = await requireAccount();
  return (
    <div className="max-w-xl space-y-6"><PageHeading title="Account Settings" />
      <section className={card}><h2 className="text-lg font-semibold">Sign-in details</h2>
        <p className={`mt-2 text-sm ${muted}`}>Email: {s.email}</p><p className={`text-sm ${muted}`}>Username: {s.username ?? "-"}</p></section>
      <PasswordForm /></div>
  );
}
