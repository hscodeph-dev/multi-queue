"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, X } from "lucide-react";
import { Logo } from "../Logo";
import { signOutAction } from "@/app/actions/auth";
import { adminNav } from "@/lib/admin-nav";

type Props = { name: string; email: string; unread: number; children: React.ReactNode };

function Nav({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto p-3">
      {adminNav.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} onClick={onNavigate} title={collapsed ? label : undefined} aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-primary text-white shadow-sm" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"}`}>
            <Icon size={18} className="shrink-0" aria-hidden />
            <span className={collapsed ? "sr-only" : ""}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ name, email, unread, children }: Props) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState(false);

  useEffect(() => { try { setCollapsed(localStorage.getItem("admin-collapsed") === "1"); } catch {} }, []);
  const toggle = () => setCollapsed((c) => { try { localStorage.setItem("admin-collapsed", c ? "0" : "1"); } catch {} return !c; });
  const hits = q.trim() ? adminNav.filter((n) => n.label.toLowerCase().includes(q.trim().toLowerCase())) : [];
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "A";
  const side = "flex flex-col border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900";

  return (
    <div className="flex min-h-screen">
      <aside className={`${side} sticky top-0 hidden h-screen shrink-0 transition-[width] lg:flex ${collapsed ? "w-[72px]" : "w-72"}`}>
        <div className="flex h-16 items-center border-b border-slate-200 px-4 dark:border-slate-700">{collapsed ? <span className="mx-auto text-sm font-bold text-primary">MQ</span> : <Logo />}</div>
        <Nav collapsed={collapsed} />
      </aside>

      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-slate-900/50" aria-label="Close menu" onClick={() => setMobile(false)} />
          <aside className={`${side} absolute inset-y-0 left-0 w-72`}>
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-700"><Logo /><button onClick={() => setMobile(false)} aria-label="Close menu"><X /></button></div>
            <Nav collapsed={false} onNavigate={() => setMobile(false)} />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
          <button className="rounded-lg p-2 lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu /></button>
          <button className="hidden rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:block" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>

          <div className="relative max-w-md flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-400" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search admin pages" placeholder="Search pages..."
              onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) { router.push(hits[0].href); setQ(""); } if (e.key === "Escape") setQ(""); }}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm dark:border-slate-600 dark:bg-slate-900" />
            {hits.length > 0 && (
              <ul className="absolute mt-2 w-full rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-600 dark:bg-slate-800">
                {hits.map((h) => <li key={h.href}><Link href={h.href} onClick={() => setQ("")} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-blue-50 dark:hover:bg-slate-700"><h.icon size={16} aria-hidden />{h.label}</Link></li>)}
              </ul>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Link href="/admin/notifications" className="relative rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
              <Bell size={20} aria-hidden />
              {unread > 0 && <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>}
            </Link>
            <div className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false); }}>
              <button onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu} aria-label="Profile menu" className="grid h-10 w-10 place-items-center rounded-full bg-primary text-sm font-semibold text-white">{initials}</button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-600 dark:bg-slate-800">
                  <div className="px-3 py-2"><p className="font-medium">{name}</p><p className="truncate text-sm text-slate-500 dark:text-slate-400">{email}</p><p className="text-xs text-slate-500 dark:text-slate-400">Super Admin</p></div>
                  <form action={signOutAction}><button role="menuitem" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"><LogOut size={16} aria-hidden />Sign out</button></form>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
