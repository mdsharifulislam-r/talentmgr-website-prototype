"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, Crown, Library, LogOut, Menu, Mic2, Search, Shield, User as UserIcon, X } from "lucide-react";
import { Logo } from "./logo";
import { NotificationsMenu } from "./notifications-menu";
import { ButtonLink } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

function useClickOutside(ref: React.RefObject<HTMLElement | null>, onOut: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onOut();
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, onOut]);
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, isArtist, isAdmin, logout } = useAuth();
  // Menu is open only for the path it was opened on, so navigating closes it.
  const [mobileOpenAt, setMobileOpenAt] = useState<string | null>(null);
  const mobileOpen = mobileOpenAt === pathname;
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Tucks away while scrolling down the page, slides back on any scroll up.
  const [hidden, setHidden] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useClickOutside(menuRef, () => setMenuOpen(false));

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 240);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-500 ease-out",
        scrolled ? "border-b border-white/5 bg-ink-900/70 backdrop-blur-xl backdrop-saturate-150" : "bg-transparent",
        hidden && !menuOpen && !mobileOpen && "-translate-y-full",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 md:px-8">
        <Logo />
        <ul className="ml-6 hidden items-center gap-1 lg:flex">
          {siteConfig.mainNav.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={cn("rounded-full px-3.5 py-1.5 text-[13px] transition", isActive(l.href) ? "bg-white/8 text-cream" : "text-mist hover:text-cream")}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1.5">
          <Link href="/search" aria-label="Search" className="rounded-full p-2.5 text-mist transition hover:bg-white/5 hover:text-cream">
            <Search className="size-[18px]" />
          </Link>

          {ready && user ? (
            <>
              <NotificationsMenu />
              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenuOpen((o) => !o)} className="ml-1 flex items-center gap-2 rounded-full border border-white/10 py-1 pr-3 pl-1 transition hover:border-white/25" aria-haspopup="menu" aria-expanded={menuOpen}>
                  <span className="relative size-7 overflow-hidden rounded-full">
                    <Image src={user.avatar} alt="" fill sizes="28px" className="object-cover" />
                  </span>
                  <span className="hidden max-w-24 truncate text-xs sm:block">{user.name.split(" ")[0]}</span>
                  {user.isPremium && <Crown className="size-3.5 text-gold-400" />}
                </button>
                {menuOpen && (
                  <div role="menu" className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-white/10 bg-ink-850 p-1.5 shadow-2xl" onClick={() => setMenuOpen(false)}>
                    <div className="px-3 py-2.5">
                      <p className="truncate text-sm font-medium">{user.name}</p>
                      <p className="truncate text-xs text-mist">{user.email}</p>
                    </div>
                    <div className="my-1 h-px bg-white/5" />
                    <MenuLink href="/library" icon={Library}>Your library</MenuLink>
                    <MenuLink href="/account" icon={UserIcon}>Account & billing</MenuLink>
                    {isArtist && <MenuLink href="/studio" icon={Mic2}>Artist studio</MenuLink>}
                    {isAdmin && <MenuLink href="/admin" icon={Shield}>Admin dashboard</MenuLink>}
                    {!user.isPremium && <MenuLink href="/premium" icon={Crown}>Go Premium</MenuLink>}
                    <div className="my-1 h-px bg-white/5" />
                    <button
                      onClick={async () => {
                        await logout();
                        router.push("/");
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-mist hover:bg-white/5 hover:text-cream"
                    >
                      <LogOut className="size-4" /> Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : ready ? (
            <div className="hidden items-center gap-2 sm:flex">
              <ButtonLink href="/login" variant="ghost" size="sm">Log in</ButtonLink>
              <ButtonLink href="/register" variant="secondary" size="sm">Join free</ButtonLink>
            </div>
          ) : (
            <div className="h-8 w-28" />
          )}

          <button className="rounded-full p-2.5 text-mist hover:bg-white/5 lg:hidden" onClick={() => setMobileOpenAt(mobileOpen ? null : pathname)} aria-label="Menu">
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-white/5 bg-ink-900/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <ul className="grid gap-1">
            {siteConfig.mainNav.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={cn("block rounded-xl px-4 py-2.5 text-sm", isActive(l.href) ? "bg-white/8" : "text-mist")}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          {!user && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <ButtonLink href="/login" variant="outline" size="sm">Log in</ButtonLink>
              <ButtonLink href="/register" variant="secondary" size="sm">Join free</ButtonLink>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

function MenuLink({ href, icon: Icon, children }: { href: string; icon: typeof Bell; children: React.ReactNode }) {
  return (
    <Link href={href} role="menuitem" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-mist hover:bg-white/5 hover:text-cream">
      <Icon className="size-4" /> {children}
    </Link>
  );
}
