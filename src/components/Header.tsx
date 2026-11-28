"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { nav } from "@/lib/site";
import { btnPrimary, container } from "@/lib/ui";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const link = (href: string) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-slate-100 dark:hover:bg-slate-800 ${path === href ? "text-primary" : ""}`;
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
      <div className={`${container} flex h-16 items-center justify-between`}>
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((n) => <Link key={n.href} href={n.href} className={link(n.href)} aria-current={path === n.href ? "page" : undefined}>{n.label}</Link>)}
          <Link href="/account/register" className="ml-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">Register Account</Link>
          <Link href="/account/login" className={`${btnPrimary} !py-2 text-sm`}>Login User Account</Link>
        </nav>
        <button className="rounded-lg p-2 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className={`${container} flex flex-col gap-1 pb-4 lg:hidden`}>
          {[...nav, { href: "/account/login", label: "Login User Account" }, { href: "/account/register", label: "Register Account" }].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={link(n.href)}>{n.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
