import type { Metadata } from "next";
import { BookingPage } from "@/components/booking/BookingPage";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Book an Appointment" };

// Visitors can preview and fill in the form. Signing in is required only to submit (enforced again on the server).
export default async function Book() {
  const s = await getSession();
  const profile = s && !s.roles.includes("super_admin") ? { fullName: s.fullName, email: s.email, phone: s.phone ?? "", businessName: s.businessName ?? "", businessType: s.businessType ?? "" } : null;
  return <BookingPage profile={profile} />;
}
