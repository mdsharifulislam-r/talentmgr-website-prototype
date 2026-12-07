"use client";

import { BarChart3, Disc3, FileWarning, Handshake, LayoutDashboard, Megaphone, MessagesSquare, Users, UserCheck, Wallet, Crown } from "lucide-react";
import { DashboardShell, type DashNavItem } from "@/components/layout/dashboard-shell";

const nav: DashNavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users, roles: ["admin"] },
  { href: "/admin/artists", label: "Artists & verification", icon: UserCheck, roles: ["admin"] },
  { href: "/admin/music", label: "Music & mixtapes", icon: Disc3, roles: ["admin"], badge: 4 },
  { href: "/admin/collaborations", label: "Collabs & split sheets", icon: Handshake, roles: ["admin"] },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: Crown, roles: ["admin"] },
  { href: "/admin/promotions", label: "Promotions", icon: Megaphone, roles: ["admin"] },
  { href: "/admin/community", label: "Community moderation", icon: MessagesSquare, roles: ["admin"] },
  { href: "/admin/moderation", label: "Copyright & reports", icon: FileWarning, roles: ["admin"] },
  { href: "/admin/finance", label: "Finance", icon: Wallet, roles: ["admin", "finance"] },
  { href: "/admin/reports", label: "Reports", icon: BarChart3, roles: ["admin", "finance"] },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Admin" nav={nav} allow={["admin", "finance"]}>
      {children}
    </DashboardShell>
  );
}
