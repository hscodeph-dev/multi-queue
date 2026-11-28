import type { Metadata } from "next";
import { Faq } from "@/components/Faq";
import { PageHero } from "@/components/PageHero";
import { container } from "@/lib/ui";

export const metadata: Metadata = { title: "Frequently Asked Questions" };

export default function FaqPage() {
  return (
    <>
      <PageHero title="Frequently asked questions" />
      <div className={`${container} max-w-3xl pt-4`}><Faq /></div>
    </>
  );
}
