import { BarChart3, Bell, Building2, CalendarClock, KeyRound, LayoutDashboard, ListOrdered, Palette, RotateCcw, ScrollText, Settings, Timer } from "lucide-react";

export const adminNav = [
  { href: "/admin", label: "Dashboard Overview", icon: LayoutDashboard },
  { href: "/admin/appointments", label: "Appointment Management", icon: CalendarClock },
  { href: "/admin/businesses", label: "Business Management", icon: Building2 },
  { href: "/admin/access", label: "Account Activation & Expiration", icon: Timer },
  { href: "/admin/credentials", label: "Login Credentials Management", icon: KeyRound },
  { href: "/admin/password-resets", label: "Password Reset Management", icon: RotateCcw },
  { href: "/admin/queues", label: "Queue Monitoring", icon: ListOrdered },
  { href: "/admin/reports", label: "Reports & Analytics", icon: BarChart3 },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/website", label: "Website Customization", icon: Palette },
  { href: "/admin/settings", label: "System Settings", icon: Settings },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
];
