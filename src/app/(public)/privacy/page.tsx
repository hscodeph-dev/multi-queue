import type { Metadata } from "next";
import { Legal } from "@/components/Legal";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  return <Legal title="Privacy Policy" sections={[
    ["What we collect", "From business owners: name, email, contact number, business details and appointment information. From customers who join a queue: their name, selected concern, and optionally a contact number and a short note. We do not collect customer email addresses or create customer accounts."],
    ["How we use it", "Business information is used to review requests and operate your account. Customer information is used only to run the queue for the business the customer registered with, and is visible only to that business."],
    ["Emails", "We email business owners for account setup, password resets and administrative notices. We do not email customers."],
    ["Cookies", "Customers receive a secure cookie that lets their queue portal reopen on the same browser. Signing out removes it."],
    ["Retention", "Queue records are kept for the period configured for the platform and then removed or anonymized. Business records are kept while an account exists."],
    ["Your rights", "You may ask to access, correct or delete your personal data. Contact us using the details on the Contact page."],
  ]} />;
}
