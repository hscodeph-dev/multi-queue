import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { PageHero } from "@/components/PageHero";
import { FormCard } from "@/components/FormCard";
import { container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <>
      <PageHero title="Contact us" subtitle="Questions before you book? Send us a message." />
      <div className={`${container} grid gap-10 pt-4 md:grid-cols-2`}>
        <ul className="space-y-4">
          <li className="flex gap-3"><Mail className="text-primary" aria-hidden /><span>{site.email}</span></li>
          <li className="flex gap-3"><Phone className="text-primary" aria-hidden /><span>{site.phone}</span></li>
          <li className="flex gap-3"><MapPin className="text-primary" aria-hidden /><span>{site.address}</span></li>
          <li className={muted}>{site.hours}</li>
        </ul>
        <FormCard submit="Send message" note="The contact form goes live in Phase 14. For now, please use the email or phone number shown." fields={[
          { name: "name", label: "Your name", required: true },
          { name: "email", label: "Email address", type: "email", required: true },
          { name: "message", label: "Message", textarea: true, required: true },
        ]} />
      </div>
    </>
  );
}
