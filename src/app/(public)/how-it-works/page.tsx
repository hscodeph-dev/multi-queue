import type { Metadata } from "next";
import { steps } from "@/lib/site";
import { PageHero } from "@/components/PageHero";
import { container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "How It Works" };

const customer = [
  "Scan the business QR code.",
  "Enter your name and choose your concern.",
  "Get a queue number and open your personal portal.",
  "Watch your status update live, then go to your counter when called.",
];

export default function HowItWorks() {
  return (
    <>
      <PageHero title="How it works" subtitle="Two short journeys: one for the business, one for the customer." />
      <div className={`${container} grid gap-12 pt-4 md:grid-cols-2`}>
        <section>
          <h2 className="text-2xl font-semibold">For business owners</h2>
          <ol className="mt-4 space-y-4">
            {steps.map((s, i) => (
              <li key={s.title} className="border-l-4 border-primary pl-4"><p className="font-semibold">{i + 1}. {s.title}</p><p className={muted}>{s.text}</p></li>
            ))}
          </ol>
        </section>
        <section>
          <h2 className="text-2xl font-semibold">For customers</h2>
          <ol className="mt-4 space-y-4">
            {customer.map((c, i) => <li key={c} className="border-l-4 border-secondary pl-4"><span className="font-semibold">{i + 1}.</span> {c}</li>)}
          </ol>
          <p className={`mt-6 text-sm ${muted}`}>No account, password or email address is needed.</p>
        </section>
      </div>
    </>
  );
}
