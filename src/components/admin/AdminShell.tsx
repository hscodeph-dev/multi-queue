"use client";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { signOutAction } from "@/app/actions/auth";
import { adminNav } from "@/lib/admin-nav";

export function AdminShell({ name, email, unread, children }: { name: string; email: string; unread: number; children: React.ReactNode }) {
  return <DashboardShell kind="admin" items={adminNav} user={{ name, email, role: "System Administrator" }} unread={unread} notificationsHref="/admin/notifications" signOut={signOutAction}>{children}</DashboardShell>;
}
