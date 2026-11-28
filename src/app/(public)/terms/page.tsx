import type { Metadata } from "next";
import { Legal } from "@/components/Legal";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function Terms() {
  return <Legal title="Terms and Conditions" sections={[
    ["Using the service", "The platform is provided to approved businesses and their authorized staff. You agree to use it lawfully and to keep your login details private."],
    ["Access periods", "Business access runs between the activation and expiration dates set at approval. After expiration or suspension, queue operations and new customer registrations are paused. Your records are kept."],
    ["Your data", "Each business is responsible for the accuracy and lawful handling of the customer information it collects through its queue."],
    ["Acceptable use", "Do not attempt to access another business's data, disrupt the service, or upload unsafe or unlawful content."],
    ["Availability", "We work to keep the service available but do not guarantee uninterrupted operation."],
    ["Changes", "We may update these terms. Continued use after an update means you accept the new terms."],
  ]} />;
}
