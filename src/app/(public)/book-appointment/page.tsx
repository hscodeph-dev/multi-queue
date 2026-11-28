import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Book an Appointment" };

// Booking needs an account: visitors are sent to log in first, then back to the booking page.
export default async function Book() {
  const s = await getSession();
  if (!s) redirect("/account/login?next=/account/book&notice=booking");
  redirect(s.roles.includes("super_admin") ? "/admin" : "/account/book");
}
