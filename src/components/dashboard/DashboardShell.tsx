"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, Crown, LifeBuoy, LogOut, Menu, MonitorPlay, PanelLeftClose, PanelLeftOpen, Search, X, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { ThemeToggle } from "@/components/site/ThemeToggle";

export type NavItem = { href: string; label: string; icon: LucideIcon };
type Props = {
  kind: "admin" | "account"; items: NavItem[]; user: { name: string; email: string; role: string }; unread: number; notificationsHref: string;
  signOut: () => Promise<void>; profileLinks?: { href: string; label: string }[]; children: React.ReactNode;
};

function Menu_({ items, kind, unread, notificationsHref, collapsed, signOut, onNavigate }: Pick<Props, "items" | "kind" | "unread" | "notificationsHref" | "signOut"> & { collapsed: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  const base = kind === "admin" ? "/admin" : "/account/dashboard";
  const row = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition";
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <nav aria-label={kind === "admin" ? "Admin" : "Account"} className="flex-1 space-y-1 overflow-y-auto p-3">
        {!collapsed && <p className="px-3 pb-2 pt-1 text-xs font-semibold tracking-wider text-slate-400">MAIN MENU</p>}
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === base ? path === href : path.startsWith(href);
          return (
            <Link key={href} href={href} onClick={onNavigate} title={collapsed ? label : undefined} aria-current={active ? "page" : undefined}
              className={`${row} ${active ? "bg-primary text-white shadow-md shadow-blue-500/25" : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"}`}>
              <Icon size={18} className="shrink-0" aria-hidden /><span className={`flex-1 ${collapsed ? "sr-only" : ""}`}>{label}</span>
              {href === notificationsHref && unread > 0 && !collapsed && <span className="grid min-w-5 place-items-center rounded-full bg-danger px-1.5 text-[11px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>}
            </Link>
          );
        })}
        {kind === "account" && (
          <form action={signOut}><button className={`${row} text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800`} title={collapsed ? "Logout" : undefined}><LogOut size={18} className="shrink-0" aria-hidden /><span className={collapsed ? "sr-only" : ""}>Logout</span></button></form>
        )}
      </nav>
      {!collapsed && (kind === "admin" ? (
        <div className="space-y-4 p-3">
          <div className="flex items-center gap-3 rounded-2xl bg-blue-50 p-3 dark:bg-slate-800"><span className="grid h-10 w-10 place-items-center rounded-full bg-amber-100 text-amber-600"><Crown size={20} aria-hidden /></span>
            <span className="text-sm"><span className="block font-semibold">Super Admin</span><span className="text-xs text-slate-500 dark:text-slate-400">Manage the entire platform</span></span></div>
          <p className="px-1 text-xs text-slate-400">© {new Date().getFullYear()} Multi-Queue. All rights reserved.</p>
        </div>
      ) : (
        <div className="space-y-3 p-3">
          <a href="/account/go/queue-dashboard" className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-3 py-2.5 text-sm font-semibold text-white shadow-md"><MonitorPlay size={16} aria-hidden />Login to Queue Dashboard</a>
          <div className="rounded-2xl bg-blue-50 p-4 text-sm dark:bg-slate-800"><LifeBuoy size={22} className="text-primary" aria-hidden /><p className="mt-2 font-semibold">Need Help?</p>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Contact our support team for assistance.</p>
            <Link href="/contact" className="mt-3 inline-flex rounded-lg bg-primary px-3 py-2 font-medium text-white">Contact Support</Link></div>
        </div>
      ))}
    </div>
  );
}

export function DashboardShell({ kind, items, user, unread, notificationsHref, signOut, profileLinks = [], children }: Props) {
  const router = useRouter();
  const search = useRef<HTMLInputElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const key = `${kind}-collapsed`;
  useEffect(() => { try { setCollapsed(localStorage.getItem(key) === "1"); } catch {} }, [key]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && kind === "admin") { e.preventDefault(); search.current?.focus(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [kind]);
  const toggle = () => setCollapsed((c) => { try { localStorage.setItem(key, c ? "0" : "1"); } catch {} return !c; });
  const hits = q.trim() ? items.filter((n) => n.label.toLowerCase().includes(q.trim().toLowerCase())) : [];
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "U";
  const side = "flex flex-col border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900";

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
        <button className="rounded-lg p-2 lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu /></button>
        <button className="hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:block" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}</button>
        <div className="hidden sm:block"><Logo subtitle={false} href={kind === "admin" ? "/admin" : "/account/dashboard"} /></div>
        {kind === "admin" ? (
          <div className="relative ml-2 max-w-xl flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-3 text-slate-400" aria-hidden />
            <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search admin pages" placeholder="Search pages, appointments, or anything..."
              onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) { router.push(hits[0].href); setQ(""); } if (e.key === "Escape") setQ(""); }}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-14 text-sm dark:border-slate-600 dark:bg-slate-800" />
            <kbd className="pointer-events-none absolute right-3 top-2.5 hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-400 sm:block dark:border-slate-600 dark:bg-slate-900">Ctrl K</kbd>
            {hits.length > 0 && (
              <ul className="absolute mt-2 w-full rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-600 dark:bg-slate-800">
                {hits.map((h) => <li key={h.href}><Link href={h.href} onClick={() => setQ("")} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-blue-50 dark:hover:bg-slate-700"><h.icon size={16} aria-hidden />{h.label}</Link></li>)}
              </ul>
            )}
          </div>
        ) : (
          <div className="ml-2 min-w-0"><p className="truncate text-lg font-bold sm:text-xl">Welcome back, {user.name}</p>
            <p className="hidden text-sm text-slate-500 dark:text-slate-400 sm:block">Manage your appointments and queue dashboard access in one place.</p></div>
        )}
        <div className="ml-auto flex items-center gap-1">
          <Link href={notificationsHref} className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
            <Bell size={20} aria-hidden />{unread > 0 && <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>}
          </Link>
          <ThemeToggle />
          <div className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false); }}>
            <button onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu} aria-label="Profile menu" className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-slate-100 dark:hover:bg-slate-800">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-semibold text-white">{initials}</span>
              <span className="hidden text-left text-sm md:block"><span className="block font-semibold">{user.name}</span><span className="block text-xs text-slate-500 dark:text-slate-400">{user.role}</span></span>
              <ChevronDown size={16} className="hidden text-slate-400 md:block" aria-hidden />
            </button>
            {menu && (
              <div role="menu" className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-600 dark:bg-slate-800">
                <div className="px-3 py-2"><p className="font-medium">{user.name}</p><p className="truncate text-sm text-slate-500 dark:text-slate-400">{user.email}</p></div>
                {profileLinks.map((l) => <Link key={l.href} role="menuitem" href={l.href} className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700">{l.label}</Link>)}
                <form action={signOut}><button role="menuitem" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"><LogOut size={16} aria-hidden />{kind === "admin" ? "Sign out" : "Logout"}</button></form>
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="flex">
        <aside className={`${side} sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 transition-[width] lg:flex ${collapsed ? "w-[72px]" : "w-72"}`}>
          <Menu_ items={items} kind={kind} unread={unread} notificationsHref={notificationsHref} collapsed={collapsed} signOut={signOut} />
        </aside>
        {mobile && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button className="absolute inset-0 bg-slate-900/50" aria-label="Close menu" onClick={() => setMobile(false)} />
            <aside className={`${side} absolute inset-y-0 left-0 w-72`}>
              <div className="flex h-16 items-center justify-between px-4"><Logo subtitle={false} /><button onClick={() => setMobile(false)} aria-label="Close menu"><X /></button></div>
              <Menu_ items={items} kind={kind} unread={unread} notificationsHref={notificationsHref} collapsed={false} signOut={signOut} onNavigate={() => setMobile(false)} />
            </aside>
          </div>
        )}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"><div className="mx-auto max-w-7xl">{children}</div></main>
      </div>
    </div>
  );
}
