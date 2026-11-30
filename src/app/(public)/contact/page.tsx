import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, ExternalLink, HelpCircle, MapPin, Mail, MessageCircle, Phone, Headset } from "lucide-react";
import { Faq } from "@/components/Faq";
import { Accent, CTABand, Eyebrow, IconBadge } from "@/components/site/blocks";
import { PersonArt } from "@/components/site/art";
import { ContactForm } from "@/components/site/ContactForm";
import { site } from "@/lib/site";
import { btnPrimary, card, container, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  const info = [[Mail, "Email Us", site.email], [Phone, "Call Us", site.phone], [MapPin, "Visit Us", site.address], [Clock, "Business Hours", site.hours]] as const;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`;
  return (
    <>
      <section className={`${container} max-w-7xl grid items-start gap-10 py-14 lg:grid-cols-[1.25fr_1fr]`}>
        <div className="relative">
          <Eyebrow>Get in touch</Eyebrow>
          <h1 className="mt-5 text-5xl font-extrabold tracking-tight">Contact <Accent>Us</Accent></h1>
          <p className="mt-2 text-xl text-slate-500">We&apos;re here to help</p>
          <p className={`mt-4 max-w-md ${muted}`}>Have questions before you book an appointment? Send us a message and our team will get back to you as soon as possible.</p>
          <ul className="mt-8 space-y-5">{info.map(([Icon, t, v]) => (
            <li key={t} className="flex items-center gap-4"><IconBadge icon={Icon} className="h-14 w-14" size={24} /><div><p className="font-semibold">{t}</p><p className={`text-sm ${muted}`}>{v}</p></div></li>
          ))}</ul>
          <div className="pointer-events-none absolute -bottom-2 right-0 hidden h-56 w-52 xl:block" aria-hidden>
            <div className="absolute inset-x-0 bottom-0 top-4 rounded-[50px] bg-blue-100/70" /><div className="absolute bottom-0 left-2 h-52 w-48 overflow-hidden"><PersonArt className="h-60 w-48" /></div>
          </div>
        </div>
        <section className={`${card} !p-7`} aria-labelledby="msg-title">
          <div className="mb-6 flex items-center gap-4"><IconBadge icon={MessageCircle} className="h-14 w-14 !rounded-full" /><div><h2 id="msg-title" className="text-xl font-bold">Send us a message</h2><p className={`text-sm ${muted}`}>Fill out the form and we&apos;ll get back to you.</p></div></div>
          <ContactForm />
        </section>
      </section>

      <section className={`${container} max-w-7xl grid gap-6 pb-12 lg:grid-cols-2`}>
        <div className={card}>
          <div className="mb-5 flex items-center gap-4"><IconBadge icon={MapPin} className="h-12 w-12" size={22} /><div><h2 className="text-xl font-bold">Our Location</h2><p className={`text-sm ${muted}`}>Visit our office.</p></div></div>
          <div className="rounded-xl bg-slate-50 p-6 dark:bg-slate-900/60"><MapPin className="text-red-500" aria-hidden /><p className="mt-2 font-semibold">{site.name}</p><p className={muted}>{site.address}</p>
            <a href={maps} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">Open in Google Maps <ExternalLink size={14} aria-hidden /></a></div>
        </div>
        <div className="rounded-2xl bg-blue-50/60 p-6 dark:bg-slate-800/60">
          <div className="mb-5 flex items-center gap-4"><IconBadge icon={HelpCircle} className="h-12 w-12" size={22} /><div><h2 className="text-xl font-bold">Frequently Asked Questions</h2><p className={`text-sm ${muted}`}>Quick answers to common questions.</p></div></div>
          <Faq limit={3} /><Link href="/faq" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">View all FAQs <ArrowRight size={16} aria-hidden /></Link>
        </div>
      </section>
      <section className={`${container} max-w-7xl pb-16`}>
        <CTABand title="Still have questions?" text="Our team is ready to help you. Reach out to us anytime." art={<span className="grid h-32 w-32 place-items-center rounded-full bg-blue-100 text-primary"><Headset size={56} aria-hidden /></span>}>
          <a href={`mailto:${site.email}`} className={btnPrimary}>Send us a message <ArrowRight size={18} aria-hidden /></a>
        </CTABand>
      </section>
    </>
  );
}
