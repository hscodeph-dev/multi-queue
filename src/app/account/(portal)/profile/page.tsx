import { ProfileForm } from "@/components/account/AccountForms";
import { PageHeading } from "@/components/admin/ui";
import { requireAccount } from "@/lib/auth";

export const metadata = { title: "My Profile" };

export default async function Page() {
  const s = await requireAccount();
  return (
    <div className="max-w-2xl"><PageHeading title="My Profile" subtitle="Update the details we keep on your account." />
      <ProfileForm fullName={s.fullName} email={s.email} phone={s.phone ?? ""} businessName={s.businessName ?? ""} businessType={s.businessType ?? ""} /></div>
  );
}
