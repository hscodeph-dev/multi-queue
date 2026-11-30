"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogIn, Menu, UserPlus, X } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { nav } from "@/lib/site";
import { btnOutline, btnPrimary, container } from "@/lib/ui";

export function PublicNavbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const link = (href: string) => `rounded-xl px-3 py-2 text-sm font-medium transition ${path === href ? "bg-blue-50 text-primary dark:bg-slate-800" : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"}`;
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <div className={`${container} flex h-[72px] max-w-7xl items-center justify-between gap-4`}>
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
          {nav.map((n) => <Link key={n.href} href={n.href} className={link(n.href)} aria-current={path === n.href ? "page" : undefined}>{n.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-2 xl:flex">
          <ThemeToggle />
          <Link href="/account/register" className={`${btnOutline} !py-2 text-sm`}>Register Account</Link>
          <Link href="/account/login" className={`${btnPrimary} !py-2 text-sm`}>Login User Account</Link>
        </div>
        <div className="flex items-center gap-1 xl:hidden"><ThemeToggle />
          <button className="rounded-lg p-2" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}>{open ? <X /> : <Menu />}</button></div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className={`${container} flex flex-col gap-1 pb-4 xl:hidden`}>
          {nav.map((n) => <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={link(n.href)}>{n.label}</Link>)}
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Link href="/account/register" onClick={() => setOpen(false)} className={`${btnOutline} text-sm`}><UserPlus size={16} aria-hidden />Register Account</Link>
            <Link href="/account/login" onClick={() => setOpen(false)} className={`${btnPrimary} text-sm`}><LogIn size={16} aria-hidden />Login User Account</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
