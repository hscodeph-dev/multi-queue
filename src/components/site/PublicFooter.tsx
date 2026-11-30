import Link from "next/link";
import { Clock, Heart, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { nav, site } from "@/lib/site";
import { container, muted } from "@/lib/ui";

const icons: Record<string, string> = {
  facebook: "M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.5 1.6-1.5H16.6V4.4C16.3 4.4 15.4 4.3 14.4 4.3c-2.2 0-3.7 1.3-3.7 3.8v1.4H8.2v3h2.5V21h2.8z",
  x: "M17.8 3h3l-6.6 7.5L22 21h-6l-4.7-6.1L5.9 21h-3l7-8L2.5 3h6.1l4.2 5.6L17.8 3zm-1 16.2h1.7L7.3 4.7H5.5l11.3 14.5z",
  instagram: "M7.5 3h9A4.5 4.5 0 0121 7.5v9a4.5 4.5 0 01-4.5 4.5h-9A4.5 4.5 0 013 16.5v-9A4.5 4.5 0 017.5 3zm0 1.8A2.7 2.7 0 004.8 7.5v9a2.7 2.7 0 002.7 2.7h9a2.7 2.7 0 002.7-2.7v-9a2.7 2.7 0 00-2.7-2.7h-9zM12 7.8a4.2 4.2 0 110 8.4 4.2 4.2 0 010-8.4zm0 1.8a2.4 2.4 0 100 4.8 2.4 2.4 0 000-4.8zm4.5-3.2a1 1 0 110 2 1 1 0 010-2z",
  linkedin: "M4.5 9h3v11h-3V9zM6 4a1.7 1.7 0 110 3.4A1.7 1.7 0 016 4zm4 5h2.9v1.5c.4-.8 1.5-1.7 3.1-1.7 3.3 0 3.9 2.200 3.9 5V20h-3v-5.500c0-1.300 0-3-1.800-3s-2.100 1.400-2.100 2.900V20h-3V9z",
  youtube: "M21.6 7.2a2.500 2.500 0 00-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 002.400 7.200C2 8.800 2 12 2 12s0 3.200.4 4.800a2.500 2.500 0 001.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 001.800-1.800C22 15.200 22 12 22 12s0-3.200-.4-4.800zM10 15V9l5.200 3L10 15z",
};
const labels: Record<string, string> = { facebook: "Facebook", x: "X", instagram: "Instagram", linkedin: "LinkedIn", youtube: "YouTube" };

export function PublicFooter() {
  const socials = Object.entries(site.social).filter(([, url]) => url);
  const h = "mb-4 font-semibold";
  const l = `block py-1 text-sm ${muted} hover:text-primary`;
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className={`${container} grid max-w-7xl gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]`}>
        <div className="space-y-4">
          <Logo />
          <p className={`max-w-xs text-sm ${muted}`}>One platform, many businesses, each with its own private queue.</p>
          {socials.length > 0 && (
            <div className="flex gap-2">{socials.map(([k, url]) => (
              <a key={k} href={url} target="_blank" rel="noopener noreferrer" aria-label={labels[k]} className="grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-primary transition hover:bg-primary hover:text-white dark:bg-slate-800">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d={icons[k]} /></svg></a>
            ))}</div>
          )}
        </div>
        <nav aria-label="Quick links"><p className={h}>Quick Links</p>{nav.map((n) => <Link key={n.href} href={n.href} className={l}>{n.label}</Link>)}</nav>
        <nav aria-label="Account links"><p className={h}>Account</p>
          {[["/account/login", "Login User Account"], ["/login", "Login Queue Dashboard"], ["/account/register", "Register Account"], ["/faq", "FAQ"], ["/privacy", "Privacy Policy"], ["/terms", "Terms and Conditions"]].map(([href, t]) => <Link key={href} href={href} className={l}>{t}</Link>)}</nav>
        <address className="not-italic"><p className={h}>Contact Us</p>
          <ul className={`space-y-3 text-sm ${muted}`}>
            <li className="flex gap-3"><Mail size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />{site.email}</li>
            <li className="flex gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />{site.phone}</li>
            <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />{site.address}</li>
            <li className="flex gap-3"><Clock size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />{site.hours}</li>
          </ul></address>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-700">
        <div className={`${container} flex max-w-7xl flex-wrap items-center justify-between gap-2 py-5 text-sm ${muted}`}>
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p className="flex items-center gap-2">Built for better service <Heart size={16} className="fill-primary text-primary" aria-hidden /></p>
        </div>
      </div>
    </footer>
  );
}
