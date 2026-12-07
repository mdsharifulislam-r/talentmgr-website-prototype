"use client";

import { BarChart3, Disc3, FileSignature, Handshake, LayoutDashboard, Megaphone, Upload, UserRoundCheck } from "lucide-react";
import { DashboardShell, type DashNavItem } from "@/components/layout/dashboard-shell";

const nav: DashNavItem[] = [
  { href: "/studio", label: "Overview", icon: LayoutDashboard },
  { href: "/studio/upload", label: "Upload", icon: Upload },
  { href: "/studio/releases", label: "Releases", icon: Disc3 },
  { href: "/studio/collaborations", label: "Collaborations", icon: Handshake },
  { href: "/studio/split-sheets", label: "Split sheets", icon: FileSignature },
  { href: "/studio/earnings", label: "Earnings", icon: BarChart3 },
  { href: "/studio/promotions", label: "Promotions", icon: Megaphone },
  { href: "/studio/profile", label: "Profile & verification", icon: UserRoundCheck },
];

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Artist Studio" nav={nav} allow={["emerging_artist", "major_artist"]}>
      {children}
    </DashboardShell>
  );
}
