import type { Metadata } from "next";
import { BookingPage } from "@/components/booking/BookingPage";

export const metadata: Metadata = { title: "Book an Appointment" };

export default function Book() {
  return <BookingPage />;
}
