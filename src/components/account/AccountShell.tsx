"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, CalendarClock, CalendarPlus, History, LayoutDashboard, LifeBuoy, LogOut, MonitorPlay, Menu, PanelLeftClose, PanelLeftOpen, Settings, Timer, UserRound, X } from "lucide-react";
import { Logo } from "../Logo";
import { accountSignOutAction } from "@/app/actions/account";

const nav = [
  { href: "/account/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/account/book", label: "Book an Appointment", icon: CalendarPlus },
  { href: "/account/appointments", label: "My Appointments", icon: CalendarClock },
  { href: "/account/queue-access", label: "Queue Dashboard Access", icon: MonitorPlay },
  { href: "/account/access-history", label: "Access History", icon: History },
  { href: "/account/extension", label: "Request Extension", icon: Timer },
  { href: "/account/notifications", label: "Notifications", icon: Bell },
  { href: "/account/profile", label: "My Profile", icon: UserRound },
  { href: "/account/settings", label: "Account Settings", icon: Settings },
];

type Props = { name: string; email: string; role: string; unread: number; children: React.ReactNode };

function Sidebar({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  const item = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition";
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <nav aria-label="Account" className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = path === href || (href !== "/account/dashboard" && path.startsWith(href));
          return (
            <Link key={href} href={href} onClick={onNavigate} title={collapsed ? label : undefined} aria-current={active ? "page" : undefined}
              className={`${item} ${active ? "bg-gradient-to-r from-[#2196F3] to-[#4F46E5] text-white shadow-lg shadow-blue-900/30" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <Icon size={18} className="shrink-0" aria-hidden /><span className={collapsed ? "sr-only" : ""}>{label}</span>
            </Link>
          );
        })}
        <form action={accountSignOutAction}>
          <button className={`${item} text-slate-300 hover:bg-white/10 hover:text-white`} title={collapsed ? "Logout" : undefined}><LogOut size={18} className="shrink-0" aria-hidden /><span className={collapsed ? "sr-only" : ""}>Logout</span></button>
        </form>
      </nav>
      {!collapsed && (
        <div className="space-y-3 p-3">
          <a href="/account/go/queue-dashboard" className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-[#0B1B4D] transition hover:bg-blue-50"><MonitorPlay size={16} aria-hidden />Login to Queue Dashboard</a>
          <div className="rounded-2xl bg-white/10 p-4 text-sm text-slate-200">
            <LifeBuoy size={22} className="text-sky-300" aria-hidden />
            <p className="mt-2 font-semibold text-white">Need Help?</p>
            <p className="mt-1 text-slate-300">Contact our support team for assistance.</p>
            <Link href="/contact" className="mt-3 inline-flex rounded-lg bg-gradient-to-r from-[#2196F3] to-[#4F46E5] px-3 py-2 font-medium text-white">Contact Support</Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function AccountShell({ name, email, role, unread, children }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => { try { setCollapsed(localStorage.getItem("account-collapsed") === "1"); } catch {} }, []);
  const toggle = () => setCollapsed((c) => { try { localStorage.setItem("account-collapsed", c ? "0" : "1"); } catch {} return !c; });
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "U";
  const side = "flex flex-col bg-[#0B1B4D] text-slate-200";

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-sky-50 to-white dark:from-slate-900 dark:to-slate-900">
      <aside className={`${side} sticky top-0 hidden h-screen shrink-0 transition-[width] lg:flex ${collapsed ? "w-[72px]" : "w-72"}`}>
        <div className="flex h-16 items-center px-4 text-white">{collapsed ? <span className="mx-auto font-bold">MQ</span> : <Logo />}</div>
        <Sidebar collapsed={collapsed} />
      </aside>
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-slate-900/60" aria-label="Close menu" onClick={() => setMobile(false)} />
          <aside className={`${side} absolute inset-y-0 left-0 w-72`}>
            <div className="flex h-16 items-center justify-between px-4 text-white"><Logo /><button onClick={() => setMobile(false)} aria-label="Close menu"><X /></button></div>
            <Sidebar collapsed={false} onNavigate={() => setMobile(false)} />
          </aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex min-h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
          <button className="rounded-lg p-2 lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu /></button>
          <button className="hidden rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:block" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}</button>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold sm:text-xl">Welcome back, {name}</p>
            <p className="hidden text-sm text-slate-500 dark:text-slate-400 sm:block">Manage your appointments and queue dashboard access in one place.</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/account/notifications" className="relative rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
              <Bell size={20} aria-hidden />{unread > 0 && <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>}
            </Link>
            <div className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false); }}>
              <button onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu} aria-label="Profile menu" className="flex items-center gap-2 rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#2196F3] to-[#7C3AED] text-sm font-semibold text-white">{initials}</span>
                <span className="hidden text-left text-sm md:block"><span className="block font-medium">{name}</span><span className="block text-xs text-slate-500 dark:text-slate-400">{role}</span></span>
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-600 dark:bg-slate-800">
                  <div className="px-3 py-2"><p className="font-medium">{name}</p><p className="truncate text-sm text-slate-500 dark:text-slate-400">{email}</p></div>
                  <Link role="menuitem" href="/account/profile" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700">My Profile</Link>
                  <Link role="menuitem" href="/account/settings" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700">Account Settings</Link>
                  <form action={accountSignOutAction}><button role="menuitem" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"><LogOut size={16} aria-hidden />Logout</button></form>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
