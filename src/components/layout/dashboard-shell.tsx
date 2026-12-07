"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Menu, X, type LucideIcon } from "lucide-react";
import { Logo } from "./logo";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

export interface DashNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Restrict an item to some roles (e.g. finance-only sections) */
  roles?: Role[];
  badge?: number;
}

/**
 * Sidebar layout shared by the Artist Studio and the Admin dashboard.
 * Performs a client-side role check; the API must enforce the same rules.
 */
export function DashboardShell({ title, nav, allow, children }: { title: string; nav: DashNavItem[]; allow: Role[]; children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (v: boolean) => setOpenAt(v ? pathname : null);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);

  if (!ready || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="size-6 animate-spin text-mist" />
      </div>
    );
  }

  if (!allow.includes(user.role)) {
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div>
          <p className="font-display text-3xl font-bold">No access</p>
          <p className="mt-2 text-sm text-mist">Your account ({user.role.replace("_", " ")}) can&apos;t open the {title}.</p>
          <Link href="/" className="mt-6 inline-block text-sm text-coral-300 hover:underline">Back to home</Link>
        </div>
      </div>
    );
  }

  const items = nav.filter((n) => !n.roles || n.roles.includes(user.role));
  const base = nav[0]?.href ?? "/";
  const isActive = (href: string) => (href === base ? pathname === href : pathname.startsWith(href));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Logo />
        <button className="rounded-full p-2 text-mist lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="size-5" />
        </button>
      </div>
      <p className="px-6 pt-2 pb-3 text-[10px] font-semibold tracking-[0.25em] text-mist uppercase">{title}</p>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {items.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition",
              isActive(n.href) ? "bg-gradient-to-r from-coral-500/20 to-transparent text-cream" : "text-mist hover:bg-white/5 hover:text-cream",
            )}
          >
            <n.icon className={cn("size-4", isActive(n.href) && "text-coral-400")} />
            <span className="flex-1">{n.label}</span>
            {!!n.badge && <span className="rounded-full bg-coral-500 px-1.5 text-[10px] font-semibold text-ink-950">{n.badge}</span>}
          </Link>
        ))}
      </nav>
      <div className="border-t border-white/5 p-3">
        <Link href="/" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-mist hover:bg-white/5 hover:text-cream">
          <ArrowLeft className="size-4" /> Back to listening
        </Link>
        <div className="mt-2 flex items-center gap-3 rounded-2xl bg-white/[0.03] p-3">
          <span className="relative size-9 overflow-hidden rounded-full">
            <Image src={user.avatar} alt="" fill sizes="36px" className="object-cover" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-mist capitalize">{user.role.replace("_", " ")}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/5 bg-ink-950/60 backdrop-blur-xl lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button className="absolute inset-0 bg-ink-950/70" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-ink-900">{sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/5 bg-ink-900/80 px-4 backdrop-blur-xl lg:hidden">
        <button onClick={() => setOpen(true)} className="rounded-full p-2 text-mist" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
        <span className="font-display font-semibold">{title}</span>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 pb-32 md:px-8">{children}</main>
    </div>
  );
}
