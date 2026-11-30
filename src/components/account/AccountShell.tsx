"use client";
import { Bell, CalendarClock, CalendarPlus, History, LayoutDashboard, MonitorPlay, Settings, Timer, UserRound } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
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

export function AccountShell({ name, email, role, unread, children }: { name: string; email: string; role: string; unread: number; children: React.ReactNode }) {
  return <DashboardShell kind="account" items={nav} user={{ name, email, role }} unread={unread} notificationsHref="/account/notifications" signOut={accountSignOutAction}
    profileLinks={[{ href: "/account/profile", label: "My Profile" }, { href: "/account/settings", label: "Account Settings" }]}>{children}</DashboardShell>;
}
