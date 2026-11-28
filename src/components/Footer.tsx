import Link from "next/link";
import { Logo } from "./Logo";
import { nav, site } from "@/lib/site";
import { container, muted } from "@/lib/ui";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-200 dark:border-slate-700">
      <div className={`${container} grid gap-8 py-12 md:grid-cols-3`}>
        <div className="space-y-3">
          <Logo />
          <p className={`max-w-xs text-sm ${muted}`}>One platform, many businesses, each with its own private queue.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-2 text-sm">
          {[...nav, { href: "/account/login", label: "Login User Account" }, { href: "/account/register", label: "Register Account" }, { href: "/login", label: "Queue Dashboard Login" }, { href: "/faq", label: "FAQ" }, { href: "/privacy", label: "Privacy Policy" }, { href: "/terms", label: "Terms and Conditions" }].map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-primary">{n.label}</Link>
          ))}
        </nav>
        <address className={`space-y-1 text-sm not-italic ${muted}`}>
          <p>{site.email}</p><p>{site.phone}</p><p>{site.address}</p><p>{site.hours}</p>
        </address>
      </div>
      <p className={`${container} pb-8 text-sm ${muted}`}>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
    </footer>
  );
}
