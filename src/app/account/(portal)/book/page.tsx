import { BookingPage } from "@/components/booking/BookingPage";
import { requireAccount } from "@/lib/auth";

export const metadata = { title: "Book an Appointment" };

export default async function Page() {
  const s = await requireAccount();
  return <BookingPage profile={{ fullName: s.fullName, email: s.email, phone: s.phone ?? "", businessName: s.businessName ?? "", businessType: s.businessType ?? "" }} />;
}
