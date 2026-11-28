import type { Metadata } from "next";
import { FormCard } from "@/components/FormCard";
import { PageHero } from "@/components/PageHero";
import { container } from "@/lib/ui";

export const metadata: Metadata = { title: "Book an Appointment" };

export default function Book() {
  return (
    <>
      <PageHero title="Book an appointment" subtitle="Tell us about your business. We review each request and confirm by email. Booking does not activate an account." />
      <div className={`${container} max-w-2xl pt-4`}>
        <FormCard submit="Request appointment" note="Booking opens in Phase 5. This preview shows the information we will ask for." fields={[
          { name: "business", label: "Business name", required: true },
          { name: "owner", label: "Owner complete name", required: true },
          { name: "email", label: "Email address", type: "email", required: true },
          { name: "phone", label: "Contact number", type: "tel", required: true },
          { name: "type", label: "Business type", required: true, options: ["Clinic", "Service center", "Government office", "Retail", "Other"] },
          { name: "address", label: "Business address", required: true },
          { name: "date", label: "Preferred appointment date", type: "date", required: true },
          { name: "time", label: "Preferred appointment time", type: "time", required: true },
          { name: "purpose", label: "Appointment purpose", textarea: true, required: true },
          { name: "info", label: "Additional information", textarea: true },
        ]} />
      </div>
    </>
  );
}
