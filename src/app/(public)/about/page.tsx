import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <>
      <PageHero title="About us" subtitle="We make waiting less stressful for customers and less chaotic for staff." />
      <div className={`${container} max-w-3xl space-y-5 pt-4 ${muted}`}>
        <p>Multi-Queue is a single platform where many independent businesses run their own queues side by side. Each business has its own staff, counters, customers, branding and reports, and none of it is visible to anyone else.</p>
        <p>We built it around three ideas: customers should never need an account to be served, staff should see the whole queue at a glance, and a business should only need a phone and a printed QR code to start.</p>
        <p>Access is arranged personally. Every business starts with an appointment so we can understand how you work before turning anything on.</p>
      </div>
    </>
  );
}
